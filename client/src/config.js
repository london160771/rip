export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8787";
export const SOLANA_RPC_URL = import.meta.env.VITE_HELIUS_RPC_URL || "https://api.mainnet-beta.solana.com";
export const EXPECTED_SERVER_MODE = import.meta.env.VITE_API_URL ? "real" : null;

export const STORAGE_KEYS = {
  session: "rip.session",
  guideDone: "rip.guideDone",
  packPrefix: "rip.pack.",
};

export const MIN_BET_MICRO = 5_000_000;
export const MAX_BET_MICRO = 50_000_000;
export const DEFAULT_BET_TEXT = "5";
export const EXAMPLE_BET_MICRO = 5_000_000;

export const RARITY_LABELS = { common: "Common", rare: "Rare", legendary: "Legendary" };
export const RARITY_HINTS = { common: "Likely", rare: "Could go either way", legendary: "Long shot, big win" };
export const FREE_PACKS_PER_DAY = 10;
export const PACK_THEMES = [
  { id: "mixed", label: "Mixed" },
  { id: "sports", label: "Sports" },
  { id: "crypto", label: "Crypto" },
  { id: "politics", label: "Politics" },
];
export const DEFAULT_PACK_THEME = "mixed";
export const RARITY_PRICE_RANGES = { common: "YES 70¢ and up", rare: "YES 30–69¢", legendary: "YES under 30¢" };
export const RARITIES = ["common", "rare", "legendary"];
export const PROVIDER_LABELS = { polymarket: "Polymarket", kalshi: "Kalshi" };

export const MODE_LABELS = {
  real: "REAL · SOLANA MAINNET",
  demo: "DEMO MODE",
  practice: "PRACTICE",
};

export const FLOW_STEPS = ["Open pack", "See rarity", "Call YES / NO", "Cash out or wait", "Claim"];

export const EXPLORER_TX_URL = "https://solscan.io/tx/";
export const ORDER_POLL_INTERVAL_MS = 2000;
export const ORDER_POLL_LIMIT_MS = 60_000;
export const COLLECTION_REFRESH_MS = 15_000;
export const HEALTH_RETRY_MS = 5000;
export const HEALTH_MAX_ATTEMPTS = 24;
export const RESEND_INTERVAL_MS = 2000;
