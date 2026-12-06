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

This file, the UI banners, PRD §17 and the code agree. Status: **Phase 1 — DEMO MODE works (fixture markets recorded from the live Jupiter API on 2026-12-06). Wallet sign-in is real (your wallet signs a free message). Packs, bets and real mode not wired yet.**
