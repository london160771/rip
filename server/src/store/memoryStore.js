import { newUser } from "./userDefaults.js";

function copy(value) {
  return value ? structuredClone(value) : null;
}

function createUserRepository(users) {
  return {
    async findOrCreate(wallet, now) {
      if (!users.has(wallet)) users.set(wallet, newUser(wallet, now));
      return copy(users.get(wallet));
    },
    async get(wallet) {
      return copy(users.get(wallet));
    },
    async setGuideDone(wallet) {
      const user = users.get(wallet);
      if (user) user.guideDone = true;
      return copy(user);
    },
    async setPracticeDone(wallet) {
      const user = users.get(wallet);
      if (user) user.practiceDone = true;
      return copy(user);
    },
    async setShowOnLeaderboard(wallet, show) {
      const user = users.get(wallet);
      if (user) user.showOnLeaderboard = show;
      return copy(user);
    },
    async listLeaderboardPlayers(limit) {
      return [...users.values()].filter((user) => user.showOnLeaderboard).slice(0, limit).map(copy);
    },
    async useFreePack(wallet, day, limit) {
      const user = users.get(wallet);
      if (!user) return null;
      const usedToday = user.packDay === day ? user.packsUsedToday : 0;
      if (usedToday >= limit) return null;
      user.packDay = day;
      user.packsUsedToday = usedToday + 1;
      return copy(user);
    },
    async changePracticeBalance(wallet, deltaMicro) {
      const user = users.get(wallet);
      if (!user || user.practiceBalanceMicro + deltaMicro < 0) return null;
      user.practiceBalanceMicro += deltaMicro;
      return copy(user);
    },
  };
}

function createPackRepository(packs) {
  return {
    async create(pack) {
      packs.set(pack.id, copy(pack));
      return copy(pack);
    },
    async get(id) {
      return copy(packs.get(id));
    },
    async replaceCard(id, index, fromState, card) {
      const pack = packs.get(id);
      if (!pack || pack.cards[index]?.state !== fromState) return null;
      pack.cards[index] = copy(card);
      return copy(pack);
    },
  };
}

function createPracticeBetRepository(bets) {
  return {
    async create(bet) {
      bets.set(bet.id, copy(bet));
      return copy(bet);
    },
    async get(id) {
      return copy(bets.get(id));
    },
    async listByOwner(owner, limit) {
      return [...bets.values()]
        .filter((bet) => bet.owner === owner)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, limit)
        .map(copy);
    },
    async listSettledSince(since, limit) {
      return [...bets.values()]
        .filter((bet) => bet.settledAt && bet.settledAt >= since)
        .slice(0, limit)
        .map(copy);
    },
    async update(id, fromState, changes) {
      const bet = bets.get(id);
      if (!bet || bet.state !== fromState) return null;
      Object.assign(bet, copy(changes));
      return copy(bet);
    },
  };
}

function createRealBetRepository(bets) {
  return {
    async create(bet) {
      bets.set(bet.orderPubkey, copy(bet));
      return copy(bet);
    },
    async getByOrder(orderPubkey) {
      return copy(bets.get(orderPubkey));
    },
    async positionsByWallet(wallet) {
      return [...bets.values()].filter((bet) => bet.wallet === wallet && bet.positionPubkey).map((bet) => bet.positionPubkey);
    },
    async latestForCard(packId, cardIndex) {
      const matches = [...bets.values()].filter((bet) => bet.packId === packId && bet.cardIndex === cardIndex);
      matches.sort((left, right) => right.createdAt - left.createdAt);
      return copy(matches[0]);
    },
    async update(orderPubkey, changes) {
      const bet = bets.get(orderPubkey);
      if (!bet) return null;
      Object.assign(bet, copy(changes));
      return copy(bet);
    },
  };
}

function createNonceRepository(nonces) {
  return {
    async create(record) {
      nonces.set(record.nonce, { ...record });
    },
    async consume({ nonce, wallet }) {
      const record = nonces.get(nonce);
      if (!record || record.wallet !== wallet) return null;
      nonces.delete(nonce);
      return record;
    },
  };
}

export function createMemoryStore() {
  return {
    kind: "memory",
    users: createUserRepository(new Map()),
    nonces: createNonceRepository(new Map()),
    packs: createPackRepository(new Map()),
    practiceBets: createPracticeBetRepository(new Map()),
    realBets: createRealBetRepository(new Map()),
  };
}
