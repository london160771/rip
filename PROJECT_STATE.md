# PROJECT_STATE — Rip

> Where the project actually stands right now. A progress log, not requirements (those live in `PRD.md`).
> Update at the end of every phase, before committing. Only write what was verified.
> If this file and the repo disagree, the repo wins. Fix this file.

**Last updated:** 2026-12-06 · **By:** Claude (Phase 0) · **Commit:** see §10

---

## 1. Right now

- **Active phase:** Phase 2 — Packs, rarity, practice, Judge Mode (PRD §27)
- **Status:** Phases 0–1 done. Manual Stop 1 done (keys set as cloud env vars; a new session is needed to see them).
- **Next step:** pack + practice + judge endpoints, Pack and Judge screens
- **Blocked by:** nothing

## 2. Phase tracker

| Phase (PRD §27) | Status | Verified on | Commit | Manual stop after |
|---|---|---|---|---|
| 0 — Foundation + DEMO MODE | Done | 2026-12-06 | see §10 | Stop 1 (keys + Gate 0) |
| 1 — Wallet log-in + guide | Done | 2026-12-06 | see §10 | — |
| 2 — Packs, rarity, practice, Judge Mode | Not started | | | — |
| 3 — Real bets, collection, cash out, claim | Not started | | | Stop 2 (deploy + real bet) |
| 4 — Docs page, polish, README | Not started | | | Stop 3 (video + submit) |
| 5 — P1 extras | Not started | | | — |

## 3. Last verification

| Check | Command | Result | Date |
|---|---|---|---|
| Full gate | `npm run verify` | pass (exit 0) | 2026-12-06 |
| Tests | `npm test` | 74 passed (server 63, client 11); 2 Mongo tests skipped (no `MONGODB_URI_TEST` in this session) | 2026-12-06 |
| Lint | `npm run lint` | 0 errors, 0 warnings | 2026-12-06 |
| Build | `npm run build` | pass | 2026-12-06 |
| UI at 390px | screenshot | `docs/screenshots/phase1-*.png` | 2026-12-06 |
| Seed 42 (PRD §19) | `npm test` | pass | 2026-12-06 |
| Safety lab (PRD §18) | `npm test` | 1 of 6 (#1 nonce reuse) | 2026-12-06 |

## 4. What works (verified)

- `npm run dev` starts the API (port 8787) and the client (port 5173). With no keys the API runs DEMO MODE and the home page shows the `DEMO MODE` banner. If the API is down the banner says `SERVER OFFLINE` (never a mode it can't prove).
- `GET /health` → `{ ok, mode }`. Unknown routes → structured `not_found`.
- Core logic (pure, tested): rarity, seeded pack picker (no duplicates, Rare/Legendary guarantee, different events preferred), money math in integer micro-units (BigInt), card state machine, market pool filter (INV-8), market → card mapping.
- Jupiter client: only INV-7 routes (allowlist), `x-api-key`, 10 s timeout, 1 retry on GET network errors only, errors → `upstream_unavailable`.
- Fixture client for DEMO MODE: 29 events / 86 markets recorded from the live API on 2026-12-06.
- Wallet log-in (Phase 1): Solflare listed first, Phantom second (wallet adapter). Nonce → wallet signs a free message → server checks the ed25519 signature → JWT (7 days). Nonce is single-use (atomic delete) and expires after 5 min. One user per wallet (upsert). `/v1/me` returns packs left today + practice balance. Auth routes rate-limited (30/min/IP).
- First-visit guide: 4 screens, Skip on each, Escape closes, saved per browser (localStorage) and per user (`/v1/me/guide-done`), reopened from "How it works".
- Verified in a real browser (Playwright) with an injected test wallet that signs with a generated keypair: connect → sign in → "3 free packs left today · practice balance $100.00" → reload keeps the session and the guide stays closed.

## 5. Real vs mocked right now

See `REAL_VS_MOCKED.md`. Short version: DEMO MODE only so far (fixture markets recorded from the live API). Real mode turns on when `JUPITER_API_KEY` and `MONGODB_URI` are set.

## 6. Live proof

| Item | Value |
|---|---|
| Live URL (client) | [ ] |
| API URL (Render, Frankfurt) | [ ] |
| Judge Mode | [ ] |
| Network | Solana mainnet |
| Gate 0 result (PRD §16) | Part 1 pass: 407 open markets with Adesope's key (2026-12-06). Order fill still to check (Stop 2). |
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
- MongoDB code is written but not yet run against Atlas from here (this session started before the keys were added). The Mongo tests skip cleanly without `MONGODB_URI_TEST`. Real mode refuses to start without `MONGODB_URI` or `JWT_SECRET` (fail closed).
- `npm audit`: 15 moderate advisories, all inside the wallet adapter packages (e.g. `uuid` via `@solflare-wallet/sdk`). No fix without changing wallet libraries; client-side only.
- Vite warns the client bundle is over 500 kB (wallet libraries). Not a blocker.

## 9. Handoff notes

- **Read first:** `CLAUDE.md`, the PRD sections for the active phase, then this file.
- **Branch:** `main` (work is also pushed to `claude/project-thread-6slocq`) · **Uncommitted work:** no
- **Env vars needed (names only):** server — `JUPITER_API_KEY`, `MONGODB_URI`, `MONGODB_URI_TEST` (optional), `JWT_SECRET`, `HELIUS_RPC_URL`, `CLIENT_ORIGIN`; client — `VITE_API_URL`, `VITE_HELIUS_RPC_URL`
- **Watch out for:** `api.jup.ag` may be unreachable from the cloud environment — use fixtures (CLAUDE.md §8).

## 10. Build log

Newest first.

- **2026-12-06 — Phase 1 done.** Files: `server/src/auth/*`, `server/src/store/*`, `server/src/routes/{authRoutes,meRoutes}.js`, `server/src/users/publicUser.js`, `server/src/core/packQuota.js`, `server/src/http/validate.js`; `client/src/{wallet,auth,guide}/*`, `Header`, `SignInButton`, `AccountStatus`, `format.js`. Tests: 74 passed, 2 skipped (Mongo, no test DB here). Safety lab #1 passes. `npm run verify` exit 0. Browser check at 390px and 1280px with a test wallet. Gate 0 part 1 passed at Manual Stop 1 (407 open markets with Adesope's key). Commit: see git log `feat: phase 1`.
- **2026-12-06 — Phase 0 done.** Files: root workspaces + `eslint.config.js`; `server/src/{config,env,errors,app,index}.js`, `server/src/core/*`, `server/src/jupiter/*`, `server/src/db/connectDatabase.js`, `server/fixtures/markets.json`; `client/src/*`. Tests: 54 passed (server 49, client 5). `npm run verify` exit 0. Screenshots at 390px and 1280px checked. Evidence: `api.jup.ag` is reachable from the cloud without a key; PRD §14 corrected (integer prices, unix-second times, outcome-label titles, pagination) and logged in §16. Limits: no keys, no DB. Commit: `06dc74d`.
- **2026-12-06** — Docs created: PRD, CLAUDE, PROJECT_STATE, ROADMAP, README, REAL_VS_MOCKED.
