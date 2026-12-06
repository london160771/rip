import { newUser } from "./userDefaults.js";

function copy(value) {
  return value ? structuredClone(value) : null;
}

export function createMemoryStore() {
  const users = new Map();
  const nonces = new Map();

  return {
    kind: "memory",
    users: {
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
    },
    nonces: {
      async create(record) {
        nonces.set(record.nonce, { ...record });
      },
      async consume({ nonce, wallet }) {
        const record = nonces.get(nonce);
        if (!record || record.wallet !== wallet) return null;
        nonces.delete(nonce);
        return record;
      },
    },
  };
}
