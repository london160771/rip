export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8787";
export const SOLANA_RPC_URL = import.meta.env.VITE_HELIUS_RPC_URL || "https://api.mainnet-beta.solana.com";

export const STORAGE_KEYS = {
  session: "rip.session",
  guideDone: "rip.guideDone",
};

export const MODE_LABELS = {
  real: "REAL · SOLANA MAINNET",
  demo: "DEMO MODE",
  practice: "PRACTICE",
};

export const FLOW_STEPS = ["Open pack", "See rarity", "Call YES / NO", "Cash out or wait", "Claim"];
