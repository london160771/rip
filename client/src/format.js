const MICRO_PER_USDC = 1_000_000;
const CENTS_PER_USDC = 100;
const MICRO_PER_CENT = MICRO_PER_USDC / CENTS_PER_USDC;

export function formatUsd(micro) {
  const cents = Math.floor(micro / MICRO_PER_CENT);
  const dollars = Math.floor(cents / CENTS_PER_USDC);
  const rest = String(cents % CENTS_PER_USDC).padStart(2, "0");
  return `$${dollars.toLocaleString("en-US")}.${rest}`;
}

export function formatSignedUsd(micro) {
  return micro < 0 ? `−${formatUsd(-micro)}` : `+${formatUsd(micro)}`;
}
