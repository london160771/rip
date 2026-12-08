import { readFileSync } from "node:fs";
import { AppError } from "../src/errors.js";
import { createFixtureClient } from "../src/jupiter/fixtureClient.js";

function recorded(name, owner) {
  const text = readFileSync(new URL(`../fixtures/jupiter/${name}.json`, import.meta.url), "utf8");
  return JSON.parse(owner ? text.replaceAll('"OWNER"', JSON.stringify(owner)) : text);
}

export function upstreamFailure(status, code, message) {
  const error = new AppError("upstream_unavailable");
  error.upstream = { status, code, message };
  return error;
}

export function recordedFailure(name) {
  const { status, body } = recorded(name);
  return upstreamFailure(status, body.code, body.message);
}

export function createJupiterFake(marketSource = createFixtureClient()) {
  const calls = [];
  const fake = { calls, owner: null, listEvents: marketSource.listEvents, getMarket: marketSource.getMarket };
  const behaviour = {
    createOrder: () => recorded("create-order", fake.owner),
    getOrderStatus: () => ({ status: "created" }),
    execute: () => ({ status: "Success", signature: "SIG" }),
    getPositions: () => recorded("positions", fake.owner),
    getHistory: () => recorded("history", fake.owner),
    closePosition: () => recorded("create-order", fake.owner),
    claimPosition: () => recorded("claim-position", fake.owner),
  };
  fake.behaviour = behaviour;
  for (const name of Object.keys(behaviour)) {
    fake[name] = async (...args) => {
      calls.push({ name, args });
      return behaviour[name](...args);
    };
  }
  return fake;
}
