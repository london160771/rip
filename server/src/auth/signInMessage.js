export function signInMessage(wallet, nonce) {
  return [
    "Sign in to Rip",
    "",
    "This is free. It does not send a transaction or move any funds.",
    "",
    `Wallet: ${wallet}`,
    `Nonce: ${nonce}`,
  ].join("\n");
}
