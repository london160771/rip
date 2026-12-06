import bs58 from "bs58";
import nacl from "tweetnacl";

const PUBLIC_KEY_BYTES = 32;
const SIGNATURE_BYTES = 64;

function decodeBase58(text, expectedLength) {
  try {
    const bytes = bs58.decode(text);
    return bytes.length === expectedLength ? bytes : null;
  } catch {
    return null;
  }
}

export function isValidWalletAddress(wallet) {
  return decodeBase58(wallet, PUBLIC_KEY_BYTES) !== null;
}

export function verifySignature({ wallet, message, signature }) {
  const publicKey = decodeBase58(wallet, PUBLIC_KEY_BYTES);
  const signatureBytes = decodeBase58(signature, SIGNATURE_BYTES);
  if (!publicKey || !signatureBytes) return false;
  return nacl.sign.detached.verify(new TextEncoder().encode(message), signatureBytes, publicKey);
}
