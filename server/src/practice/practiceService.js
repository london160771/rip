import { randomUUID } from "node:crypto";
import { COLLECTION_LIMIT, JUDGE_OWNER_PREFIX } from "../config.js";
import { CARD_STATE, canTransition } from "../core/cardState.js";
import { isBettable } from "../core/marketPool.js";
import { assertBetAmount, currentValueMicro, entryFor, sellPriceFor, settledOutcome } from "../core/practiceBet.js";
import { AppError } from "../errors.js";

const NOT_ENOUGH_PRACTICE = "Not enough practice money.";

export function createPracticeService({ store, markets, packs, clock }) {
  async function freshOpenMarket(marketId) {
    const market = await markets.getFreshMarket(marketId);
    if (!isBettable(market, clock())) throw new AppError("market_closed");
    return market;
  }

  function present(bet, market) {
    return { ...bet, valueMicro: market ? currentValueMicro(bet, market) : null };
  }

  async function settleIfResolved(bet, market) {
    const outcome = settledOutcome(bet, market);
    if (bet.state !== CARD_STATE.LIVE || !outcome) return bet;
    const settled = await store.practiceBets.update(bet.id, CARD_STATE.LIVE, { state: outcome, settledAt: clock() });
    if (!settled) return store.practiceBets.get(bet.id);
    if (outcome === CARD_STATE.WON && !bet.owner.startsWith(JUDGE_OWNER_PREFIX)) {
      await store.users.changePracticeBalance(bet.owner, bet.contractsMicro);
    }
    return settled;
  }

  return {
    async placeBet({ owner, packId, cardIndex, side, amountMicro, chargeBalance }) {
      assertBetAmount(amountMicro);
      const pack = await packs.getOwnedPack(packId, owner);
      if (pack.kind === "real") throw new AppError("invalid_request", "Real packs need a real bet.");
      const card = pack.cards[cardIndex];
      if (!card) throw new AppError("not_found", "Card not found.");
      if (!canTransition(card.state, CARD_STATE.KEPT_PRACTICE)) throw new AppError("illegal_transition");
      const market = await freshOpenMarket(card.marketId);
      if (chargeBalance && !(await store.users.changePracticeBalance(owner, -amountMicro))) {
        throw new AppError("insufficient_usdc", NOT_ENOUGH_PRACTICE);
      }
      try {
        await packs.moveCard(pack, cardIndex, CARD_STATE.KEPT_PRACTICE);
      } catch (error) {
        if (chargeBalance) await store.users.changePracticeBalance(owner, amountMicro);
        throw error;
      }
      const bet = {
        id: randomUUID(),
        owner,
        packId,
        cardIndex,
        marketId: card.marketId,
        title: card.title,
        rarity: card.rarity,
        side,
        amountMicro,
        ...entryFor(market, side, amountMicro),
        state: CARD_STATE.LIVE,
        cashoutMicro: null,
        createdAt: clock(),
        settledAt: null,
      };
      return present(await store.practiceBets.create(bet), market);
    },

    async cashOut({ owner, betId }) {
      const bet = await store.practiceBets.get(betId);
      if (!bet || bet.owner !== owner) throw new AppError("not_found", "Practice bet not found.");
      if (bet.state !== CARD_STATE.LIVE) throw new AppError("illegal_transition");
      const market = await freshOpenMarket(bet.marketId);
      const sellPrice = sellPriceFor(market, bet.side);
      if (!Number.isInteger(sellPrice)) throw new AppError("market_closed");
      const cashoutMicro = currentValueMicro(bet, market);
      const cashed = await store.practiceBets.update(bet.id, CARD_STATE.LIVE, {
        state: CARD_STATE.CASHED_OUT,
        cashoutMicro,
        settledAt: clock(),
      });
      if (!cashed) throw new AppError("illegal_transition");
      await store.users.changePracticeBalance(owner, cashoutMicro);
      return present(cashed, market);
    },

    async listWithValues(owner) {
      const bets = await store.practiceBets.listByOwner(owner, COLLECTION_LIMIT);
      return Promise.all(
        bets.map(async (bet) => {
          if (bet.state !== CARD_STATE.LIVE) return present(bet, null);
          const market = await markets.getFreshMarket(bet.marketId);
          return present(await settleIfResolved(bet, market), market);
        }),
      );
    },
  };
}
