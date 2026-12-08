# Real vs. mocked — Rip

Stated plainly. The banner always shows the mode: **`REAL · SOLANA MAINNET`**, **`PRACTICE`**, or **`DEMO MODE`**.

| Part | Real or mocked | Proof |
|---|---|---|
| Markets and prices | Real (Jupiter Prediction API, Solana mainnet) | [ ] |
| Real bets | Real, signed by the user's wallet | [bet, 2026-12-08](https://solscan.io/tx/5bdYvyVA2qTUWYokP5mxRpQMfxcZSCeci5WVDybrDyvxkAkSwEJj3HTr8hXBCgsKoKfmECtW4MhARuPUhPSAZUC8) |
| Cash out | Real, signed by the user's wallet | [cash-out, 2026-12-08](https://solscan.io/tx/2gVmseCCJJLTFKX8MfU89i4T8WBbAPiRQQC1CVhk5QyKx4xL1MmA3TbAF3SG19RAhkmtndeRg9xnEL4j6rE7DqAc) |
| Claim | Real, signed by the user's wallet | [explorer link or "no card settled before deadline"] |
| Practice pack bets | Simulated, using real live prices | `PRACTICE` tag |
| Judge Mode | Simulated bets, using real live prices | `PRACTICE` banner |
| No API key (local / CI) | Fixture markets, real bets disabled | `DEMO MODE` banner |
| Leaderboard, Practice tab | Real practice results from the database (simulated money), judge sessions excluded | Tab says "practice profit" |
| Leaderboard, Real tab | Real realized profit from Jupiter `GET /history`, only for positions opened through Rip, only for wallets that opted in. Empty in DEMO MODE. History shape confirmed against the first live bet (docs/evidence/live-bet-2026-12-08.md) | Tab says "Real profit from bets placed through Rip" |
| Pack picker (Mixed / Sports / Crypto / Politics) | Real live category pools in real mode; in DEMO MODE, pools recorded live on 2026-12-07 | Banner |
| Share image | Drawn in the browser from the pack as opened | Caption: prices at the moment the pack was opened |

**Fallbacks:** none in real mode. If Jupiter is down, the app shows "upstream unavailable" — it never swaps in fixture data.

**Not built yet:** see `ROADMAP.md`.

This file, the UI banners, PRD §17 and the code agree. Status: **Phases 4–5 — docs page, polish, share a pull and leaderboard added. Real bets, cash out and claim are wired and tested against Jupiter's documented response shapes. First real mainnet bet and cash-out placed on 2026-12-08 (links above). DEMO MODE uses fixture markets recorded from the live Jupiter API on 2026-12-06 (themes: 2026-12-07) and turns real bets off. Free packs: 10 a day.**
