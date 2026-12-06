import { createModels } from "./mongoModels.js";
import { newUser } from "./userDefaults.js";

const LEAN = { _id: 0 };
const DUPLICATE_KEY = 11000;

export async function createMongoStore(connection) {
  const { User, Nonce } = createModels(connection);
  await Promise.all([User.init(), Nonce.init()]);

  return {
    kind: "mongo",
    users: {
      async findOrCreate(wallet, now) {
        try {
          return await User.findOneAndUpdate(
            { wallet },
            { $setOnInsert: newUser(wallet, now) },
            { upsert: true, returnDocument: "after", projection: LEAN },
          ).lean();
        } catch (error) {
          if (error.code !== DUPLICATE_KEY) throw error;
          return User.findOne({ wallet }, LEAN).lean();
        }
      },
      get: (wallet) => User.findOne({ wallet }, LEAN).lean(),
      setGuideDone: (wallet) =>
        User.findOneAndUpdate({ wallet }, { $set: { guideDone: true } }, { returnDocument: "after", projection: LEAN }).lean(),
    },
    nonces: {
      async create(record) {
        await Nonce.create(record);
      },
      consume: ({ nonce, wallet }) => Nonce.findOneAndDelete({ nonce, wallet }, { projection: LEAN }).lean(),
    },
  };
}
