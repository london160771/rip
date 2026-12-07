# CLAUDE.md — Rip

> Single rules file for every agent. Point to PRD sections, don't copy them.
> Codex reads AGENTS.md by default, so start Codex prompts with "Read CLAUDE.md and PRD.md first."

## 1. What this is

**Rip** — a pack-opening game on Solana mainnet that lets beginners find and bet on real prediction markets (via Jupiter's Prediction API) by opening free card packs.
Tagline: Open packs. Pull real prediction markets. Call YES or NO.
Hackathon: Solana Foundation — Perps and Prediction Markets. Official deadline: Tue 2026-12-08, 10:00pm WAT. **Internal cutoff: Tue 2026-12-08, 4:00pm WAT.**

Memorable flow: `OPEN PACK → SEE RARITY → CALL YES / NO → CASH OUT OR WAIT → CLAIM`

Core guarantee: **Rip never holds user money. Every real bet, cash-out and claim is signed by the user's own wallet.**

## 2. Source of truth

One source of truth for requirements: **`PRD.md`**. Read in this order before any work:
1. `PRD.md` — the section for the part you're building.
2. `PROJECT_STATE.md` — what is actually done. A progress log, not requirements.
3. The code. The repo is the final truth for what exists.

- Cite the PRD section you build against (e.g. "PRD §10 FR-PACK-001").
- **The PRD is corrected by evidence.** If Jupiter, Helius or a library behaves differently than the PRD says, fix the PRD, log it in PRD §16, and record the raw evidence. Never build on a premise you know is false.
- If a request conflicts with the PRD, update the PRD first. Never change scope silently.

## 3. Resolved decisions

Settled in **PRD §16**: Jupiter mainnet only (no pm-AMM), free packs (10/day), pay only to bet, $5 min / $50 max, API server in Frankfurt, US/KR real betting blocked, no Rip fees. Reopen only with new evidence.

## 4. Commands

Run from the repo root. If a command isn't here, read `package.json`.

```bash
npm install              # install all workspaces
npm run dev              # client (Vite) + server (Express) together
npm test                 # all tests
npm run lint             # zero warnings
npm run build            # client production build
npm run verify           # lint + test + build — THE gate for every phase
```

Phase 0 creates these scripts. Keep this list in sync with `package.json`.

## 5. Scope

- P0 / P1 / Never: **PRD §26**. Screens: **PRD §21** (6 only). Endpoints: **PRD §14** (no extras).
- New ideas go to `ROADMAP.md`, never into the build.
- One complete vertical slice beats five half-features.

## 6. Invariants

All in **PRD §11** (INV-1 to INV-8, card state machine, error codes). Always:
- **Fail closed.** Unknown order status is never "filled". Unknown market state blocks betting.
- Money is integer USDC micro-units (1 USDC = 1,000,000). No floats in money math.
- Pack quota check-and-use is one atomic `findOneAndUpdate`.
- The server never holds keys or signs user transactions.
- Structured errors only: `{ code, message, retryable, nextAction }`. No swallowed errors.

## 7. Honesty rules

- Never fabricate markets, prices, balances, tx hashes, user counts, test counts or screenshots.
- Fixtures are for DEMO MODE and tests only. Never swap them in when the real API fails — show `upstream_unavailable`.
- The banner (`REAL · SOLANA MAINNET` / `PRACTICE` / `DEMO MODE`) must always match the real data source.
- Keep `REAL_VS_MOCKED.md` matching the banner and the code.
- Report test counts only after they pass. Label targets as targets until measured.

## 8. Cloud environment and framework gotchas

You build in a **cloud environment**, not on Adesope's computer:
- There is **no browser wallet** here. You cannot sign real transactions. Test signing with generated keypairs (tweetnacl / @solana/web3.js `Keypair`).
- **`api.jup.ag` may be unreachable** from this environment (network allowlist, and Jupiter blocks US IPs). Never depend on it for tests. Use recorded fixtures in `server/fixtures/`. If you can reach it, you may record real responses — never commit API keys inside them.
- Secrets come from environment variables Adesope sets. Never print, log or commit their values. Only `.env.example` (names, no values) is committed.
- MongoDB: if `MONGODB_URI` is missing, the server runs DEMO MODE with an in-memory store. DB-backed tests run only when `MONGODB_URI_TEST` is set; skip them cleanly (and say so) when it isn't.
- Vite: any `VITE_` variable ships to the browser. Only `VITE_API_URL` and `VITE_HELIUS_RPC_URL` may be `VITE_`. The Jupiter key stays server-only.
- React 19: no `Date.now()` / `Math.random()` during render; no synchronous setState inside an effect body.
- Express 5: async errors reach the error handler automatically; check the installed major version.
- Solana wallet adapter: Solflare must be listed first. Use `VersionedTransaction.deserialize(Buffer.from(tx, "base64"))` for Jupiter transactions; the browser needs a `Buffer` polyfill.
- Send with `skipPreflight: true, maxRetries: 0`, confirm with `blockhash` + `lastValidBlockHeight` from Jupiter's `txMeta` (PRD §14).
- No Tailwind. Plain CSS.

## 9. Code quality

- No comments. Names explain the code.
- Small, single-purpose files. Split past ~200 lines.
- Pure core (`server/src/core/`) with no network, DB or UI — fully unit-tested.
- No dead code, no TODOs, no magic numbers (constants in `config`).
- Few dependencies; pin exact versions.
- Don't rewrite completed phases. Preserve working behavior.
- Zero lint warnings. Never commit secrets.

## 10. Phase workflow — continuous build

Phases are in **PRD §27**. Work through them **in order, without waiting for approval**:

1. Name the phase and its acceptance criteria from PRD §27.
2. Inspect the current code. Make the smallest change that meets the phase.
3. Build only that phase. Don't start the next one early.
4. **Verify:** run `npm run verify` and read the real output (beware `| tail` hiding exit codes). Check each acceptance criterion against the PRD. Screenshot the UI at 390px and desktop and look at it.
5. **If the phase matches the PRD:** update `PROJECT_STATE.md` → commit → push → move to the next phase.
6. **If it doesn't match:** fix it. Never move on with a failing check. If a PRD premise is false, fix the PRD first (§2).

Write a short phase summary in `PROJECT_STATE.md` §10 each time (files, tests and real results, limits, ideas sent to ROADMAP.md).

## 11. When to stop — MANUAL STOPS only

Stop **only** when Adesope must do something by hand. Then give him a **very simple guide**:
- numbered steps, one action each, plain words, no jargon;
- exact names of env vars to add (never ask him to paste secrets into chat);
- what to send back when done (e.g. "reply: done" or a copy of an output);
- what you'll do next.

Planned stops (PRD §27):
- **MANUAL STOP 1 (after Phase 0):** get a Jupiter API key (developers.jup.ag/portal), a MongoDB Atlas connection string, a Helius API key; add them as env vars in the cloud environment settings; run one copy-paste command on his computer to check Jupiter returns live markets, and reply with the market count it prints.
- **MANUAL STOP 2 (after Phase 3):** deploy server to Render (region **Frankfurt**) and client to Vercel; restrict the Helius key to the Vercel domain; place one real $5 bet with Solflare and cash it out; reply with the two explorer links.
- **MANUAL STOP 3 (after Phase 4):** record the demo video (PRD §22) and submit.

Any other stop (a missing secret, a paid service, a decision the PRD doesn't answer) follows the same simple-guide format. Don't stop for things you can decide from the PRD.

## 12. Demo and recording

- Phases follow **PRD §27**; demo acts are **PRD §22**. Tell Adesope in the phase summary when an act becomes recordable.
- Keep the safety lab (**PRD §18**) passing at all times — 6 of 6.
- Keep `/judge` (**PRD §23**) working: no wallet, no signup.
- Seed 42 (**PRD §19**) must always give the same pack.
- README must have: 60-second judge path, sponsor-to-file table, REAL_VS_MOCKED link, test count, video link, known limits.

## 13. Git

- **Commit and push after every phase that passes its acceptance criteria.** No approval needed between phases.
- Branch: `main`. Plain conventional messages (`feat:`, `fix:`, `docs:`), e.g. `feat: phase 2 packs, rarity, practice, judge mode`.
- Report the commit hash in `PROJECT_STATE.md`.
- Never commit `.env`, keys, or recorded responses containing keys. Never force-push or rewrite history.
- Never deploy. Adesope deploys (MANUAL STOP 2).

## 14. Deadline discipline

- **After Tue 4pm WAT:** no new features. Only broken links, README errors, secret removal, final checks.
- **After Tue 10pm WAT:** no feature commits. Keep the demo live.
- Late ideas go to `ROADMAP.md`.

## 15. Definition of done

A phase is done when its PRD §27 acceptance criteria pass, `npm run verify` passes, `PROJECT_STATE.md` is updated, and the commit is pushed. The project checklist is **PRD §30**.
