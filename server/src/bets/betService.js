import { ORDER_UNKNOWN_AFTER_MS, USDC_MINT } from "../config.js";
import { CARD_STATE, canTransition } from "../core/cardState.js";
import { isBettable } from "../core/marketPool.js";
import { feePayerOf } from "../core/transactionPayer.js";
import { assertBetAmount } from "../core/practiceBet.js";
import { ORDER_STATUS, orderStatusFrom, toRealCard } from "../core/realPosition.js";
import { AppError } from "../errors.js";
import { mapOrderError } from "./jupiterErrors.js";

const NOT_FOUND_STATUS = 404;

function ownerOf(position) {
  return position.ownerPubkey ?? position.owner;
}

export function createBetService({ env, store, jupiter, markets, packs, usdcBalanceMicro, clock }) {
  function assertRealMode() {
    if (env.mode !== "real") throw new AppError("real_disabled");
  }

  async function ownedBet(orderPubkey, wallet) {
    const bet = await store.realBets.getByOrder(orderPubkey);
    if (!bet || bet.wallet !== wallet) throw new AppError("not_found", "Bet not found.");
    return bet;
  }

  async function ownedPosition(wallet, positionPubkey) {
    const positions = await jupiter.getPositions(wallet);
    const position = (positions.data ?? []).find((item) => item.pubkey === positionPubkey && ownerOf(item) === wallet);
    if (!position) throw new AppError("not_found", "Position not found.");
    return toRealCard(position);
  }

  function unsignedTransaction(built) {
    if (!built?.transaction || !built?.txMeta?.blockhash) throw new AppError("upstream_unavailable", "Jupiter did not return a transaction.");
    return { transaction: built.transaction, txMeta: built.txMeta };
  }

  async function orderKnownToJupiter(orderPubkey) {
    try {
      await jupiter.getOrderStatus(orderPubkey);
      return true;
    } catch (error) {
      if (error.upstream?.status === NOT_FOUND_STATUS) return false;
      throw error;
    }
  }

  async function assertCardOpenForBet(wallet, packId, cardIndex, card) {
    if (card.state !== CARD_STATE.BET_PENDING) {
      if (!canTransition(card.state, CARD_STATE.BET_PENDING)) throw new AppError("illegal_transition");
      return null;
    }
    const previous = await store.realBets.latestForCard(packId, cardIndex);
    if (!previous || previous.wallet !== wallet || previous.txSignature) throw new AppError("illegal_transition");
    if (await orderKnownToJupiter(previous.orderPubkey)) {
      throw new AppError("illegal_transition", "Your earlier order for this card reached Jupiter. Check your Collection.");
    }
    return previous;
  }

  async function settleCard(bet, to) {
    const pack = await store.packs.get(bet.packId);
    const card = pack?.cards[bet.cardIndex];
    if (card && canTransition(card.state, to)) await packs.moveCard(pack, bet.cardIndex, to);
  }

  return {
    async build({ wallet, packId, cardIndex, side, amountMicro }) {
      assertRealMode();
      assertBetAmount(amountMicro);
      const pack = await packs.getOwnedPack(packId, wallet);
      if (pack.kind !== "real") throw new AppError("invalid_request", "Practice packs use practice bets.");
      const card = pack.cards[cardIndex];
      if (!card) throw new AppError("not_found", "Card not found.");
      const unsentBet = await assertCardOpenForBet(wallet, packId, cardIndex, card);
      const market = await markets.getFreshMarket(card.marketId);
      if (!isBettable(market, clock())) throw new AppError("market_closed");
      if ((await usdcBalanceMicro(wallet)) < amountMicro) throw new AppError("insufficient_usdc");
      let built;
      try {
        built = await jupiter.createOrder({
          ownerPubkey: wallet,
          marketId: card.marketId,
          isYes: side === "yes",
          isBuy: true,
          depositAmount: String(amountMicro),
          depositMint: USDC_MINT,
        });
      } catch (error) {
        throw mapOrderError(error);
      }
      const unsigned = unsignedTransaction(built);
      const orderPubkey = built.order?.orderPubkey;
      const positionPubkey = built.order?.positionPubkey;
      if (!orderPubkey) throw new AppError("upstream_unavailable", "Jupiter did not return an order.");
      if (unsentBet) await store.realBets.update(unsentBet.orderPubkey, { status: "replaced" });
      else await packs.moveCard(pack, cardIndex, CARD_STATE.BET_PENDING);
      await store.realBets.create({
        wallet,
        packId,
        cardIndex,
        marketId: card.marketId,
        side,
        amountMicro,
        orderPubkey,
        positionPubkey: positionPubkey ?? null,
        txSignature: null,
        status: "built",
        createdAt: clock(),
        submittedAt: null,
      });
      return { ...unsigned, orderPubkey, positionPubkey: positionPubkey ?? null };
    },

    async markSubmitted({ wallet, orderPubkey, txSignature }) {
      const bet = await ownedBet(orderPubkey, wallet);
      if (bet.txSignature && bet.txSignature !== txSignature) throw new AppError("illegal_transition");
      return store.realBets.update(orderPubkey, { txSignature, status: "submitted", submittedAt: clock() });
    },

    async status({ wallet, orderPubkey }) {
      const bet = await ownedBet(orderPubkey, wallet);
      if (bet.status === ORDER_STATUS.FILLED || bet.status === ORDER_STATUS.FAILED) return { status: bet.status };
      let jupiterStatus = null;
      try {
        jupiterStatus = (await jupiter.getOrderStatus(orderPubkey)).status;
      } catch (error) {
        if (error.upstream?.status !== NOT_FOUND_STATUS) throw error;
      }
      const status = orderStatusFrom(jupiterStatus);
      if (status === ORDER_STATUS.FILLED) await settleCard(bet, CARD_STATE.LIVE);
      if (status === ORDER_STATUS.FAILED) await settleCard(bet, CARD_STATE.BET_FAILED);
      if (status !== ORDER_STATUS.PENDING) {
        await store.realBets.update(orderPubkey, { status });
        return { status };
      }
      const since = bet.submittedAt ?? bet.createdAt;
      if (clock().getTime() - new Date(since).getTime() > ORDER_UNKNOWN_AFTER_MS) throw new AppError("order_unknown");
      return { status };
    },

    async relaySigned({ wallet, signedTransaction }) {
      assertRealMode();
      if (feePayerOf(signedTransaction) !== wallet) throw new AppError("invalid_request", "This transaction is not from your wallet.");
      const result = await jupiter.execute(signedTransaction);
      return { status: result?.status ?? null, signature: result?.signature ?? null };
    },

    async realCards(wallet) {
      if (env.mode !== "real") return [];
      const positions = await jupiter.getPositions(wallet);
      return (positions.data ?? []).filter((item) => ownerOf(item) === wallet).map(toRealCard);
    },

    async buildCashOut({ wallet, positionPubkey }) {
      assertRealMode();
      const card = await ownedPosition(wallet, positionPubkey);
      if (card.state !== "live") throw new AppError("illegal_transition");
      return unsignedTransaction(await jupiter.closePosition(positionPubkey, wallet));
    },

    async buildClaim({ wallet, positionPubkey }) {
      assertRealMode();
      const card = await ownedPosition(wallet, positionPubkey);
      if (card.state !== "won") throw new AppError("illegal_transition");
      return unsignedTransaction(await jupiter.claimPosition(positionPubkey, wallet));
    },
  };
}
