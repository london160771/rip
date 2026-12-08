# PROJECT_STATE — Rip

> Where the project actually stands right now. A progress log, not requirements (those live in `PRD.md`).
> Update at the end of every phase, before committing. Only write what was verified.
> If this file and the repo disagree, the repo wins. Fix this file.

**Last updated:** 2026-12-08 · **By:** Claude (themes, 10 packs, real leaderboard) · **Commit:** see §10

---

## 1. Right now

- **Active phase:** MANUAL STOP 3 (record the demo video, submit). Stop 2 done 2026-12-08: live $5 bet + cash-out.
- **Status:** Phases 0–5 done in code and tests (Phase 5 built early at Adesope's request, PRD §16). Real orders are tested against Jupiter responses (some live-recorded, some docs-shaped); the live order check is Manual Stop 2.
- **Next step:** Adesope records the video (PRD §22) and submits before 10pm WAT
- **Blocked by:** MANUAL STOP 3

## 2. Phase tracker

| Phase (PRD §27) | Status | Verified on | Commit | Manual stop after |
|---|---|---|---|---|
| 0 — Foundation + DEMO MODE | Done | 2026-12-06 | see §10 | Stop 1 (keys + Gate 0) |
| 1 — Wallet log-in + guide | Done | 2026-12-06 | see §10 | — |
| 2 — Packs, rarity, practice, Judge Mode | Done | 2026-12-06 | see §10 | — |
| 3 — Real bets, collection, cash out, claim | Done (code + tests); live check at Stop 2 | 2026-12-06 | see §10 | Stop 2 (deploy + real bet) |
| 4 — Docs page, polish, README | Done (video link pending) | 2026-12-06 | see §10 | Stop 3 (video + submit) |
| 5 — P1 extras | Done (share a pull, leaderboard) | 2026-12-06 | see §10 | — |

## 3. Last verification

| Check | Command | Result | Date |
|---|---|---|---|
| Full gate | `npm run verify` | pass (exit 0) | 2026-12-06 |
| Tests | `npm test` | 158 passed (server 124, client 34); 5 Mongo tests skipped (`MONGODB_URI_TEST` is set but Atlas SRV can't be resolved from the cloud container) | 2026-12-06 |
| Lint | `npm run lint` | 0 errors, 0 warnings | 2026-12-06 |
| Build | `npm run build` | pass | 2026-12-06 |
| UI at 390px + 1280px | screenshot | `docs/screenshots/design-*.png` | 2026-12-06 |
| Seed 42 (PRD §19) | `npm test` | pass | 2026-12-06 |
| Safety lab (PRD §18) | `npm test` | 6 of 6 (#1–#6; #5 for US, KR and AU; #6 for real positions and practice bets) | 2026-12-06 |

## 4. What works (verified)

- `npm run dev` starts the API (port 8787) and the client (port 5173). With no keys the API runs DEMO MODE and the home page shows the `DEMO MODE` banner. If the API is down the banner says `SERVER OFFLINE` (never a mode it can't prove).
- `GET /health` → `{ ok, mode }`. Unknown routes → structured `not_found`.
- Core logic (pure, tested): rarity, seeded pack picker (no duplicates, Rare/Legendary guarantee, different events preferred), money math in integer micro-units (BigInt), card state machine, market pool filter (INV-8), market → card mapping.
- Jupiter client: only INV-7 routes (allowlist), `x-api-key`, 10 s timeout, 1 retry on GET network errors only, errors → `upstream_unavailable`.
- Fixture client for DEMO MODE: 29 events / 86 markets recorded from the live API on 2026-12-06.
- Wallet log-in (Phase 1): Solflare listed first, Phantom second (wallet adapter). Nonce → wallet signs a free message → server checks the ed25519 signature → JWT (7 days). Nonce is single-use (atomic delete) and expires after 5 min. One user per wallet (upsert). `/v1/me` returns packs left today + practice balance. Auth routes rate-limited (30/min/IP).
- First-visit guide: 4 screens, Skip on each, Escape closes, saved per browser (localStorage) and per user (`/v1/me/guide-done`), reopened from "How it works".
- Packs (Phase 2): first pack ever is practice; real packs use 1 of 3 free packs per UTC day (atomic check-and-use); practice packs are unlimited. 5 different open markets, ≥1 Rare/Legendary, different events preferred. Burn with state check. Practice bets ($5–$50) at the live buy price, debit the $100 practice balance atomically, cash out at the live sell price, settle WON/LOST from the market result (`GET /v1/collection` returns practice cards with live values; real positions come in Phase 3). Market re-fetched before every bet (INV-8).
- Judge Mode `/judge`: no wallet; practice pack + bets; seed 42 accepted in DEMO MODE only for a repeatable demo.
- Pack screen: cards flip in one by one; Legendary glows; `prefers-reduced-motion` turns the animation off. Each card shows question, rarity, YES/NO price, chance, $5 payout for each side, close date, category, source, `PRACTICE` tag.
- Banner: `DEMO MODE` whenever the server uses fixtures; in real mode `PRACTICE` on practice screens, `REAL · SOLANA MAINNET` elsewhere.
- Real bets (Phase 3, real mode only): region check (US/KR/AU blocked) → amount check → card must be revealed → market re-fetched (INV-8) → USDC balance via Helius RPC → Jupiter `POST /orders` (USDC, user's wallet as owner) → card `bet_pending` → browser signs → sent through Helius with `skipPreflight: true, maxRetries: 0`, confirmed with Jupiter's `blockhash` + `lastValidBlockHeight` → `submitted` → status polled every 2 s for up to 60 s. Only Jupiter `filled` shows "Bet placed ✓"; `failed` shows failed; anything else shows "Still processing — check Collection". Explorer link (Solscan) shown after sending.
- Collection `/collection`: real positions from Jupiter (Live / Won / Lost / Claimed / Paid out) + practice cards, refreshed every 15 s. Cash out (`DELETE /positions/{pubkey}`) and Claim (`POST /positions/{pubkey}/claim`) are built only for a position owned by the signed-in wallet, then signed and sent the same way. In DEMO MODE real bets answer `real_disabled` and the card says "Real bets are off in DEMO MODE."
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

- Real mode is untested end to end (needs deploy + wallet, Manual Stop 2).
- Atlas can't be reached from the cloud container (`querySrv ENODATA`), so the Mongo store and Mongo tests run for the first time on Render or a local machine.
- MongoDB code is written but not yet run against Atlas from here (this session started before the keys were added). The Mongo tests skip cleanly without `MONGODB_URI_TEST`. Real mode refuses to start without `MONGODB_URI` or `JWT_SECRET` (fail closed).
- `npm audit`: 15 moderate advisories, all inside the wallet adapter packages (e.g. `uuid` via `@solflare-wallet/sdk`). No fix without changing wallet libraries; client-side only.
- Vite warns the client bundle is over 500 kB (wallet libraries). Not a blocker.
- No `GET /v1/packs/:id` (PRD §14 has none), so an opened pack lives in the browser tab (sessionStorage). Reloading keeps it; a new tab shows "Pack not found". Kept cards are also in Collection (Phase 3).
- `positions.json` (one live position, owner replaced) and the two error fixtures are recorded live. `create-order.json` and `claim-position.json` are still docs-shaped (`_source: docs-shape`); replace after Manual Stop 2.
- Helius key: the client and server share `HELIUS_RPC_URL`. If the key is locked to the Vercel domain, server-side balance reads may be refused; use a second, server-only key for the server (Manual Stop 2 guide).
- Mongo store not yet run against a real database from here (starting a local MongoDB was blocked in this environment). The 5 Mongo tests will run in a session that has `MONGODB_URI_TEST`.

## 9. Handoff notes

- **Read first:** `CLAUDE.md`, the PRD sections for the active phase, then this file.
- **Branch:** `main` (work is also pushed to `claude/project-thread-6slocq`) · **Uncommitted work:** no
- **Env vars needed (names only):** server — `JUPITER_API_KEY`, `MONGODB_URI`, `MONGODB_URI_TEST` (optional), `JWT_SECRET`, `HELIUS_RPC_URL`, `CLIENT_ORIGIN`; client — `VITE_API_URL`, `VITE_HELIUS_RPC_URL`
- **Watch out for:** `api.jup.ag` may be unreachable from the cloud environment — use fixtures (CLAUDE.md §8).

## 10. Build log

Newest first.

- **2026-12-08 — MANUAL STOP 2 done: first live $5 bet and cash-out.** Site https://rip-vert.vercel.app, server https://rip-ezaw.onrender.com (Frankfurt, real mode). Bet tx `5bdYvy…UC8` (slot 479012043, USDC 6.00 → 1.00, filled 6 contracts at $4.81) and cash-out tx `2gVmse…qAc` (slot 479013199, sell filled, realized −$0.40), both checked with `getTransaction` and Jupiter `/history`. Live `/history` recorded to `server/fixtures/jupiter/history-live-2026-12-08.json`; Real leaderboard core gives −$0.40, 1 settled on it. Evidence: `docs/evidence/live-bet-2026-12-08.md`. Tests: 173 passed (server 135, client 38), 5 Mongo skipped. Next: MANUAL STOP 3 (video, submit).
- **2026-12-08 — Fix: real bets "did not land in time" (3 of 3 in the first live test).** Cause: one `sendRawTransaction` with `maxRetries: 0` and no resend, so a dropped transaction just expired. Now: resend through Helius every 2 s until settled, relay the same signed bytes to Jupiter `POST /execute` via `POST /v1/bets/relay` (fee payer checked = signed-in wallet, `server/src/core/transactionPayer.js`), and a last signature-status check before saying it failed (`client/src/wallet/send.js`). Also: real packs no longer blocked when the browser's `/health` check fails (server enforces real mode). Tests: 172 passed (server 134, client 38), 5 Mongo skipped. Live re-test pending.
- **2026-12-08 — Fix: banner said SERVER OFFLINE after a Render cold start.** The one `/health` check failed while the free server was waking, and never retried. Now it retries every 5 s for up to 2 minutes. Adesope asked for no waking message: a deployed build (with `VITE_API_URL`) shows `REAL · SOLANA MAINNET` while it checks; it still switches to DEMO MODE if the server says demo, and to SERVER OFFLINE only after 2 minutes of failures (`client/src/server/useServerMode.js`, `App.jsx`, `config.js`). Tests: 166 passed (server 130, client 36), 5 Mongo skipped.
- **2026-12-07 — Server live on Render (real mode).** `https://rip-ezaw.onrender.com/health` → `{"ok":true,"mode":"real"}`; judge packs come from live Jupiter for all four themes. Fix from the live data: the pool drops markets whose NO side has no seller (NO price 0 or $1.00); `server/src/core/marketPool.js`. Tests: 166 passed (server 130, client 36), 5 Mongo skipped.
- **2026-12-07 — Pack themes, 10 free packs, Real leaderboard (Adesope asked).** Free packs 3 → 10 a day plus "Packs are always free. You only pay when you bet." (FR-PACK-001). Pack picker Mixed / Sports / Crypto / Politics on Packs and Judge (FR-PACK-007): `server/src/markets/marketService.js` per-theme pools, `jupiterClient.listEvents(theme)`, `ThemePicker.jsx`, fixture `server/fixtures/markets-by-category.json` recorded live. Real leaderboard tab (FR-LB-002): `server/src/core/realLeaderboard.js`, `server/src/leaderboard/realLeaderboardService.js`, `GET /v1/leaderboard?board=real`, `POST /v1/me/leaderboard`, `client/src/leaderboard/{RealOptIn,LeaderboardTable,useLeaderboard}`; opt-in, only Rip positions, Jupiter `/history` realizedPnl (docs-shaped fixture until a live bet). PRD §10/§14/§16/§17/§18, README, docs page, REAL_VS_MOCKED and CLAUDE.md §3 updated. Evidence: `docs/evidence/jupiter-categories-2026-12-07.md`. Tests: 165 passed (server 129, client 36), 5 Mongo skipped. Safety lab #2 is now the 11th pack. Screenshots: `docs/screenshots/{themes,leaderboard-real}-*.png`.
- **2026-12-07 — Pre-deploy review (code + security + checklist).** Report: `docs/reviews/pre-deploy-review-2026-12-07.md`. Fixed: stuck card after a cancelled or expired signature (safe rebuild rule), unconfirmed sends now reported instead of retried, `/v1` rate limit, real mode requires `CLIENT_ORIGIN` and a 32+ character `JWT_SECRET`. Tests: 157 passed (server 124, client 33), 5 Mongo skipped. Accepted risks listed in the report.
- **2026-12-06 — Frontend redesign (Adesope asked: unslop + frontend skills, sidebar on mobile).** Direction: tactile trading cards on a quiet graphite counter; one accent (brand vermilion); signature = the perforated tear line. Top navbar on desktop, slide-in sidebar drawer under 960px (`components/{Header,MobileNav,Brand,navItems}`). Home: split hero with a sealed pack drawn in CSS that tears open while a pack opens; flow and rarity bands. Cards: chance meter, YES/NO price tiles, mono figures, legendary foil frame. Collection: positions list with summary stats. Leaderboard table, docs with sticky contents. CSS split into `client/src/styles/*`. New deps: `lucide-react`, `@fontsource-variable/bricolage-grotesque`, `@fontsource/jetbrains-mono`. No feature or text-contract changes; banner labels unchanged. Tests: 152 passed, 5 skipped. Screenshots: `docs/screenshots/design-*.png`.
- **2026-12-06 — Phase 5 done (early, PRD §16).** Share a pull: `client/src/share/*` (canvas PNG + X intent link) on Pack and Judge pages. Leaderboard: `server/src/core/leaderboard.js`, `server/src/routes/leaderboardRoutes.js`, `practiceBets.listSettledSince` (memory + Mongo, `settledAt` index), `client/src/leaderboard/LeaderboardPage.jsx`. Practice profit only, judge sessions excluded. Browser check: download gives a 1200×675 PNG; leaderboard lists 3 test wallets with signed profit. Commit: see git log `feat: phases 4 and 5`.
- **2026-12-06 — Phase 4 done (video link pending).** Docs page `/docs` (FR-DOCS-001 sections + FAQ), footer, header grid for 390px, error help links. Live fixtures recorded (`positions.json`, `error-*.json`); real card title joins event + market. Mongo tests skip with a reason when Atlas is unreachable. README: judge path, extras, sponsor table, test count, known limits. Tests: 152 passed, 5 skipped. Screenshots replaced by the redesign set. Commit: see git log `feat: phases 4 and 5`.
- **2026-12-06 — Phase 3 done (code + tests).** Files: `server/src/bets/*`, `server/src/geo/regionGuard.js`, `server/src/solana/usdcBalance.js`, `server/src/core/realPosition.js`, `server/src/routes/{betRoutes,positionRoutes}.js`, real bets store, `server/fixtures/jupiter/*` (docs-shaped); `client/src/wallet/{send,pollOrder,useRealBet}.js`, `client/src/collection/*`, `RealBetSummary`, `ExplorerLink`; `render.yaml`. Tests: 144 passed, 5 Mongo skipped. Safety lab 6 of 6. Evidence from Jupiter docs changed the PRD: Kalshi buys disabled (pool is Polymarket only, seed 42 re-recorded), AU added to the region block, Helius path confirmed allowed. Browser check: practice keep → Collection → cash out ($4.69); real pack in DEMO MODE shows the block reason. Not checked live: a real order (needs deploy + wallet; Manual Stop 2). Commit: see git log `feat: phase 3`.
- **2026-12-06 — Phase 2 done.** Files: `server/src/{markets,packs,practice}/*`, `server/src/core/practiceBet.js`, `server/src/routes/{packRoutes,practiceRoutes,judgeRoutes,collectionRoutes}.js`, `server/src/http/{schemas,rateLimiter}.js`, store packs + practice bets (memory + Mongo); `client/src/{packs,judge,server}/*`, `OpenPackButtons`, `money.js`, `client/vercel.json` (SPA rewrite). Tests: 107 passed, 5 Mongo tests skipped (no test DB in this session). Safety lab #2, #3, #4 pass. Browser check (390px): judge pack → keep → payout; sign in → first pack is practice → keep $10 → cash out ($9.68) → burn → 3 real packs → 4th blocked with the plain reason. Desktop layout fixed (amount input overflow). Demo acts 2 and 4 (practice part) are recordable in DEMO MODE. Commit: see git log `feat: phase 2`.
- **2026-12-06 — Phase 1 done.** Files: `server/src/auth/*`, `server/src/store/*`, `server/src/routes/{authRoutes,meRoutes}.js`, `server/src/users/publicUser.js`, `server/src/core/packQuota.js`, `server/src/http/validate.js`; `client/src/{wallet,auth,guide}/*`, `Header`, `SignInButton`, `AccountStatus`, `format.js`. Tests: 74 passed, 2 skipped (Mongo, no test DB here). Safety lab #1 passes. `npm run verify` exit 0. Browser check at 390px and 1280px with a test wallet. Gate 0 part 1 passed at Manual Stop 1 (407 open markets with Adesope's key). Commit: see git log `feat: phase 1`.
- **2026-12-06 — Phase 0 done.** Files: root workspaces + `eslint.config.js`; `server/src/{config,env,errors,app,index}.js`, `server/src/core/*`, `server/src/jupiter/*`, `server/src/db/connectDatabase.js`, `server/fixtures/markets.json`; `client/src/*`. Tests: 54 passed (server 49, client 5). `npm run verify` exit 0. Screenshots at 390px and 1280px checked. Evidence: `api.jup.ag` is reachable from the cloud without a key; PRD §14 corrected (integer prices, unix-second times, outcome-label titles, pagination) and logged in §16. Limits: no keys, no DB. Commit: `06dc74d`.
- **2026-12-06** — Docs created: PRD, CLAUDE, PROJECT_STATE, ROADMAP, README, REAL_VS_MOCKED.
