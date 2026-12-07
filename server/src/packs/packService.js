import { randomInt, randomUUID } from "node:crypto";
import { DEFAULT_PACK_THEME, FREE_PACKS_PER_DAY, JUDGE_OWNER_PREFIX } from "../config.js";
import { CARD_STATE, transition } from "../core/cardState.js";
import { pickPack } from "../core/packPicker.js";
import { utcDay } from "../core/packQuota.js";
import { AppError } from "../errors.js";

const MAX_SEED = 2 ** 31;

function toPackCard(marketCard) {
  return { ...marketCard, state: CARD_STATE.REVEALED, history: [] };
}

export function createPackService({ store, markets, clock }) {
  async function buildPack({ id = randomUUID(), owner, kind, seed, theme }) {
    const pool = await markets.getPool(theme);
    const picked = pickPack(pool, seed);
    if (!picked) throw new AppError("pool_empty");
    return { id, owner, kind, theme, seed, cards: picked.map(toPackCard), createdAt: clock() };
  }

  async function chooseKind(wallet, requestedKind) {
    const user = await store.users.get(wallet);
    if (!user) throw new AppError("auth_required");
    if (requestedKind === "practice" || !user.practiceDone) return "practice";
    return "real";
  }

  return {
    async openForWallet(wallet, requestedKind, { seed = randomInt(MAX_SEED), theme = DEFAULT_PACK_THEME } = {}) {
      const kind = await chooseKind(wallet, requestedKind);
      const pack = await buildPack({ owner: wallet, kind, seed, theme });
      if (kind === "real") {
        const user = await store.users.useFreePack(wallet, utcDay(clock()), FREE_PACKS_PER_DAY);
        if (!user) throw new AppError("pack_limit_reached");
      } else {
        await store.users.setPracticeDone(wallet);
      }
      return store.packs.create(pack);
    },

    async openForJudge({ seed = randomInt(MAX_SEED), theme = DEFAULT_PACK_THEME } = {}) {
      const sessionId = randomUUID();
      const pack = await buildPack({ id: sessionId, owner: judgeOwner(sessionId), kind: "judge", seed, theme });
      return { sessionId, pack: await store.packs.create(pack) };
    },

    async getOwnedPack(packId, owner) {
      const pack = await store.packs.get(packId);
      if (!pack || pack.owner !== owner) throw new AppError("not_found", "Pack not found.");
      return pack;
    },

    async moveCard(pack, index, to) {
      const card = pack.cards[index];
      if (!card) throw new AppError("not_found", "Card not found.");
      const next = transition(card, to, clock());
      const saved = await store.packs.replaceCard(pack.id, index, card.state, next);
      if (!saved) throw new AppError("illegal_transition");
      return next;
    },
  };
}

export function judgeOwner(sessionId) {
  return `${JUDGE_OWNER_PREFIX}${sessionId}`;
}
