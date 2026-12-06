# PROJECT_STATE — Rip

> Where the project actually stands right now. A progress log, not requirements (those live in `PRD.md`).
> Update at the end of every phase, before committing. Only write what was verified.
> If this file and the repo disagree, the repo wins. Fix this file.

**Last updated:** 2026-12-06 · **By:** Claude (Phase 0) · **Commit:** see §10

---

## 1. Right now

- **Active phase:** Phase 1 — Wallet log-in + guide (PRD §27)
- **Status:** Phase 0 done. Phase 1 in progress while MANUAL STOP 1 (keys) is with Adesope.
- **Next step:** `/v1/auth/*`, `/v1/me*`, wallet adapter, first-visit guide
- **Blocked by:** nothing (Manual Stop 1 keys are needed before real mode, not before Phase 1)

## 2. Phase tracker

| Phase (PRD §27) | Status | Verified on | Commit | Manual stop after |
|---|---|---|---|---|
| 0 — Foundation + DEMO MODE | Done | 2026-12-06 | see §10 | Stop 1 (keys + Gate 0) |
| 1 — Wallet log-in + guide | Not started | | | — |
| 2 — Packs, rarity, practice, Judge Mode | Not started | | | — |
| 3 — Real bets, collection, cash out, claim | Not started | | | Stop 2 (deploy + real bet) |
| 4 — Docs page, polish, README | Not started | | | Stop 3 (video + submit) |
| 5 — P1 extras | Not started | | | — |

## 3. Last verification

| Check | Command | Result | Date |
|---|---|---|---|
| Full gate | `npm run verify` | pass (exit 0) | 2026-12-06 |
| Tests | `npm test` | 54 passed (server 49, client 5) | 2026-12-06 |
| Lint | `npm run lint` | 0 errors, 0 warnings | 2026-12-06 |
| Build | `npm run build` | pass | 2026-12-06 |
| UI at 390px | screenshot | `docs/screenshots/phase0-home-390.png` | 2026-12-06 |
| Seed 42 (PRD §19) | `npm test` | pass | 2026-12-06 |
| Safety lab (PRD §18) | `npm test` | [ ] of 6 | [ ] |

## 4. What works (verified)

- `npm run dev` starts the API (port 8787) and the client (port 5173). With no keys the API runs DEMO MODE and the home page shows the `DEMO MODE` banner. If the API is down the banner says `SERVER OFFLINE` (never a mode it can't prove).
- `GET /health` → `{ ok, mode }`. Unknown routes → structured `not_found`.
- Core logic (pure, tested): rarity, seeded pack picker (no duplicates, Rare/Legendary guarantee, different events preferred), money math in integer micro-units (BigInt), card state machine, market pool filter (INV-8), market → card mapping.
- Jupiter client: only INV-7 routes (allowlist), `x-api-key`, 10 s timeout, 1 retry on GET network errors only, errors → `upstream_unavailable`.
- Fixture client for DEMO MODE: 29 events / 86 markets recorded from the live API on 2026-12-06.

## 5. Real vs mocked right now

See `REAL_VS_MOCKED.md`. Short version: DEMO MODE only so far (fixture markets recorded from the live API). Real mode turns on when `JUPITER_API_KEY` and `MONGODB_URI` are set.

## 6. Live proof

| Item | Value |
|---|---|
| Live URL (client) | [ ] |
| API URL (Render, Frankfurt) | [ ] |
| Judge Mode | [ ] |
| Network | Solana mainnet |
| Gate 0 result (PRD §16) | Partly: live markets readable without a key from the cloud (247 open). Key + order still to check. |
| Real bet tx | [ ] |
| Real cash-out tx | [ ] |
| Real users (wallets in DB) | [ ] |

## 7. Demo recordings (PRD §22)

| Act | Recorded? | File / link | Date |
|---|---|---|---|
| 1 — Confusing default | no | | |
| 2 — New way | no | | |
| 3 — Real action | no | | |
| 4 — Safety | no | | |
| 5 — Control returns | no | | |

## 8. Known issues and limitations

- No API key yet, so real mode is untested end to end.
- MongoDB not connected yet; DEMO MODE uses memory. Real mode refuses to start without `MONGODB_URI` (fail closed).

## 9. Handoff notes

- **Read first:** `CLAUDE.md`, the PRD sections for the active phase, then this file.
- **Branch:** `main` (work is also pushed to `claude/project-thread-6slocq`) · **Uncommitted work:** no
- **Env vars needed (names only):** server — `JUPITER_API_KEY`, `MONGODB_URI`, `MONGODB_URI_TEST` (optional), `JWT_SECRET`, `HELIUS_RPC_URL`, `CLIENT_ORIGIN`; client — `VITE_API_URL`, `VITE_HELIUS_RPC_URL`
- **Watch out for:** `api.jup.ag` may be unreachable from the cloud environment — use fixtures (CLAUDE.md §8).

## 10. Build log

Newest first.

- **2026-12-06 — Phase 0 done.** Files: root workspaces + `eslint.config.js`; `server/src/{config,env,errors,app,index}.js`, `server/src/core/*`, `server/src/jupiter/*`, `server/src/db/connectDatabase.js`, `server/fixtures/markets.json`; `client/src/*`. Tests: 54 passed (server 49, client 5). `npm run verify` exit 0. Screenshots at 390px and 1280px checked. Evidence: `api.jup.ag` is reachable from the cloud without a key; PRD §14 corrected (integer prices, unix-second times, outcome-label titles, pagination) and logged in §16. Limits: no keys, no DB. Commit: see git log `feat: phase 0`.
- **2026-12-06** — Docs created: PRD, CLAUDE, PROJECT_STATE, ROADMAP, README, REAL_VS_MOCKED.
