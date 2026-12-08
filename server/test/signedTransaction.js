import bs58 from "bs58";

export function signedTransactionFor(address, { versioned = true } = {}) {
  const parts = [Uint8Array.of(1), new Uint8Array(64)];
  if (versioned) parts.push(Uint8Array.of(0x80));
  parts.push(Uint8Array.of(1, 0, 1), Uint8Array.of(2), bs58.decode(address), new Uint8Array(32), new Uint8Array(32), Uint8Array.of(0));
  return Buffer.concat(parts).toString("base64");
}
