import bs58 from "bs58";

const SIGNATURE_BYTES = 64;
const PUBKEY_BYTES = 32;
const MESSAGE_HEADER_BYTES = 3;
const VERSION_FLAG = 0x80;
const SHORT_VEC_CONTINUE = 0x80;
const SHORT_VEC_VALUE = 0x7f;
const SHORT_VEC_SHIFT = 7;

function readShortVec(bytes, offset) {
  let value = 0;
  let shift = 0;
  let cursor = offset;
  while (cursor < bytes.length) {
    const byte = bytes[cursor];
    cursor += 1;
    value |= (byte & SHORT_VEC_VALUE) << shift;
    if ((byte & SHORT_VEC_CONTINUE) === 0) return { value, next: cursor };
    shift += SHORT_VEC_SHIFT;
  }
  return null;
}

export function feePayerOf(base64Transaction) {
  const bytes = Buffer.from(base64Transaction, "base64");
  const signatures = readShortVec(bytes, 0);
  if (!signatures || signatures.value < 1) return null;
  let cursor = signatures.next + signatures.value * SIGNATURE_BYTES;
  if (bytes[cursor] & VERSION_FLAG) cursor += 1;
  cursor += MESSAGE_HEADER_BYTES;
  const accounts = readShortVec(bytes, cursor);
  if (!accounts || accounts.value < 1 || accounts.next + PUBKEY_BYTES > bytes.length) return null;
  return bs58.encode(bytes.subarray(accounts.next, accounts.next + PUBKEY_BYTES));
}
