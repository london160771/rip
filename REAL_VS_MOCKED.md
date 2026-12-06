# Real vs. mocked — Rip

Stated plainly. The banner always shows the mode: **`REAL · SOLANA MAINNET`**, **`PRACTICE`**, or **`DEMO MODE`**.

| Part | Real or mocked | Proof |
|---|---|---|
| Markets and prices | Real (Jupiter Prediction API, Solana mainnet) | [ ] |
| Real bets | Real, signed by the user's wallet | [explorer link] |
| Cash out | Real, signed by the user's wallet | [explorer link] |
| Claim | Real, signed by the user's wallet | [explorer link or "no card settled before deadline"] |
| Practice pack bets | Simulated, using real live prices | `PRACTICE` tag |
| Judge Mode | Simulated bets, using real live prices | `PRACTICE` banner |
| No API key (local / CI) | Fixture markets, real bets disabled | `DEMO MODE` banner |

**Fallbacks:** none in real mode. If Jupiter is down, the app shows "upstream unavailable" — it never swaps in fixture data.

**Not built yet:** see `ROADMAP.md`.

This file, the UI banners, PRD §17 and the code agree. Status: **Phase 2 — packs, practice bets and Judge Mode work. DEMO MODE uses fixture markets recorded from the live Jupiter API on 2026-12-06; with `JUPITER_API_KEY` set, markets and prices are live. Wallet sign-in is real (a free signed message). Real bets not wired yet (Phase 3).**
