# PROJECT_STATE — Rip

> Where the project actually stands right now. A progress log, not requirements (those live in `PRD.md`).
> Update at the end of every phase, before committing. Only write what was verified.
> If this file and the repo disagree, the repo wins. Fix this file.

**Last updated:** 2026-12-06 · **By:** Claude (docs setup) · **Commit:** `[ ]`

---

## 1. Right now

- **Active phase:** Phase 0 — Foundation + DEMO MODE (PRD §27)
- **Status:** Not started
- **Next step:** Scaffold workspaces, core logic, fixtures, `npm run verify`
- **Blocked by:** nothing

## 2. Phase tracker

| Phase (PRD §27) | Status | Verified on | Commit | Manual stop after |
|---|---|---|---|---|
| 0 — Foundation + DEMO MODE | Not started | | | Stop 1 (keys + Gate 0) |
| 1 — Wallet log-in + guide | Not started | | | — |
| 2 — Packs, rarity, practice, Judge Mode | Not started | | | — |
| 3 — Real bets, collection, cash out, claim | Not started | | | Stop 2 (deploy + real bet) |
| 4 — Docs page, polish, README | Not started | | | Stop 3 (video + submit) |
| 5 — P1 extras | Not started | | | — |

## 3. Last verification

| Check | Command | Result | Date |
|---|---|---|---|
| Full gate | `npm run verify` | [ ] | [ ] |
| Tests | `npm test` | [ ] | [ ] |
| Lint | `npm run lint` | [ ] | [ ] |
| Build | `npm run build` | [ ] | [ ] |
| UI at 390px | screenshot | [ ] | [ ] |
| Seed 42 (PRD §19) | `npm test` | [ ] | [ ] |
| Safety lab (PRD §18) | `npm test` | [ ] of 6 | [ ] |

## 4. What works (verified)

- Nothing yet.

## 5. Real vs mocked right now

See `REAL_VS_MOCKED.md`. Short version: nothing built yet.

## 6. Live proof

| Item | Value |
|---|---|
| Live URL (client) | [ ] |
| API URL (Render, Frankfurt) | [ ] |
| Judge Mode | [ ] |
| Network | Solana mainnet |
| Gate 0 result (PRD §16) | [ ] |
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

- None yet.

## 9. Handoff notes

- **Read first:** `CLAUDE.md`, the PRD sections for the active phase, then this file.
- **Branch:** `main` · **Uncommitted work:** no
- **Env vars needed (names only):** server — `JUPITER_API_KEY`, `MONGODB_URI`, `MONGODB_URI_TEST` (optional), `JWT_SECRET`, `HELIUS_RPC_URL`, `CLIENT_ORIGIN`; client — `VITE_API_URL`, `VITE_HELIUS_RPC_URL`
- **Watch out for:** `api.jup.ag` may be unreachable from the cloud environment — use fixtures (CLAUDE.md §8).

## 10. Build log

Newest first.

- **2026-12-06** — Docs created: PRD, CLAUDE, PROJECT_STATE, ROADMAP, README, REAL_VS_MOCKED.
