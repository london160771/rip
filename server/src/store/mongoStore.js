import { createModels } from "./mongoModels.js";
import { newUser } from "./userDefaults.js";

const LEAN = { _id: 0 };
const AFTER = { returnDocument: "after", projection: LEAN };
const DUPLICATE_KEY = 11000;

function createUserRepository(User) {
  return {
    async findOrCreate(wallet, now) {
      try {
        return await User.findOneAndUpdate({ wallet }, { $setOnInsert: newUser(wallet, now) }, { upsert: true, ...AFTER }).lean();
      } catch (error) {
        if (error.code !== DUPLICATE_KEY) throw error;
        return User.findOne({ wallet }, LEAN).lean();
      }
    },
    get: (wallet) => User.findOne({ wallet }, LEAN).lean(),
    setGuideDone: (wallet) => User.findOneAndUpdate({ wallet }, { $set: { guideDone: true } }, AFTER).lean(),
    setPracticeDone: (wallet) => User.findOneAndUpdate({ wallet }, { $set: { practiceDone: true } }, AFTER).lean(),
    setShowOnLeaderboard: (wallet, show) =>
      User.findOneAndUpdate({ wallet }, { $set: { showOnLeaderboard: show } }, AFTER).lean(),
    listLeaderboardPlayers: (limit) => User.find({ showOnLeaderboard: true }, LEAN).limit(limit).lean(),
    useFreePack: (wallet, day, limit) =>
      User.findOneAndUpdate(
        { wallet, $or: [{ packDay: { $ne: day } }, { packsUsedToday: { $lt: limit } }] },
        [
          {
            $set: {
              packsUsedToday: { $cond: [{ $eq: ["$packDay", day] }, { $add: ["$packsUsedToday", 1] }, 1] },
              packDay: day,
            },
          },
        ],
        { ...AFTER, updatePipeline: true },
      ).lean(),
    changePracticeBalance: (wallet, deltaMicro) =>
      User.findOneAndUpdate(
        { wallet, practiceBalanceMicro: { $gte: Math.max(0, -deltaMicro) } },
        { $inc: { practiceBalanceMicro: deltaMicro } },
        AFTER,
      ).lean(),
  };
}

function createPackRepository(Pack) {
  return {
    async create(pack) {
      await Pack.create(pack);
      return pack;
    },
    get: (id) => Pack.findOne({ id }, LEAN).lean(),
    replaceCard: (id, index, fromState, card) =>
      Pack.findOneAndUpdate({ id, [`cards.${index}.state`]: fromState }, { $set: { [`cards.${index}`]: card } }, AFTER).lean(),
  };
}

function createPracticeBetRepository(PracticeBet) {
  return {
    async create(bet) {
      await PracticeBet.create(bet);
      return bet;
    },
    get: (id) => PracticeBet.findOne({ id }, LEAN).lean(),
    listByOwner: (owner, limit) => PracticeBet.find({ owner }, LEAN).sort({ createdAt: -1 }).limit(limit).lean(),
    listSettledSince: (since, limit) => PracticeBet.find({ settledAt: { $gte: since } }, LEAN).limit(limit).lean(),
    update: (id, fromState, changes) => PracticeBet.findOneAndUpdate({ id, state: fromState }, { $set: changes }, AFTER).lean(),
  };
}

function createRealBetRepository(RealBet) {
  return {
    async create(bet) {
      await RealBet.create(bet);
      return bet;
    },
    getByOrder: (orderPubkey) => RealBet.findOne({ orderPubkey }, LEAN).lean(),
    positionsByWallet: (wallet) => RealBet.distinct("positionPubkey", { wallet, positionPubkey: { $ne: null } }),
    latestForCard: (packId, cardIndex) => RealBet.findOne({ packId, cardIndex }, LEAN).sort({ createdAt: -1 }).lean(),
    update: (orderPubkey, changes) => RealBet.findOneAndUpdate({ orderPubkey }, { $set: changes }, AFTER).lean(),
  };
}

export async function createMongoStore(connection) {
  const { User, Nonce, Pack, PracticeBet, RealBet } = createModels(connection);
  await Promise.all([User.init(), Nonce.init(), Pack.init(), PracticeBet.init(), RealBet.init()]);

  return {
    kind: "mongo",
    users: createUserRepository(User),
    nonces: {
      async create(record) {
        await Nonce.create(record);
      },
      consume: ({ nonce, wallet }) => Nonce.findOneAndDelete({ nonce, wallet }, { projection: LEAN }).lean(),
    },
    packs: createPackRepository(Pack),
    practiceBets: createPracticeBetRepository(PracticeBet),
    realBets: createRealBetRepository(RealBet),
  };
}
