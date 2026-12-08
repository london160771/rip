# PRD — Rip

**Open packs. Pull real prediction markets. Call YES or NO.**

| | |
|---|---|
| **Status** | Final — build against this |
| **Version** | 1.0 |
| **Date** | 2026-12-06 |
| **Owner** | Adesope (Ayyoweb3) |
| **Hackathon / track** | Solana Foundation — Perps and Prediction Markets (main track) |
| **Official deadline** | Tuesday 2026-12-08, 4:00pm ET = **10:00pm WAT** |
| **Internal cutoff** | Tuesday 2026-12-08, **4:00pm WAT** |
| **Links** | Repo: https://github.com/london160771/rip · Live: [ ] · Video: [ ] · Judge Mode: [ ]/judge |

> **This file is the only source of truth for requirements.** Agents read the relevant section before building and cite it (e.g. "PRD §10"). When reality disagrees with this file, fix this file and log it in §16.
> Use simple words. Every section must be specific enough to build and test against.

---

## 1. One-line definition

Rip is a pack-opening game on Solana mainnet that lets people new to prediction markets find and bet on real markets by opening free card packs, instead of digging through confusing trading screens full of charts and order books.

**Memorable flow (use it everywhere — code, UI, README, video):**

```
OPEN PACK → SEE RARITY → CALL YES / NO → CASH OUT OR WAIT → CLAIM
```

---

## 2. The story (the video's spine)

- **Act 1 — The confusing default.** A beginner opens a prediction market site: hundreds of markets, prices like "0.23", charts, order books. They don't know where to start, so they leave.
- **Act 2 — The new way.** They open a free Rip pack. Five cards flip over. Each card is one real yes/no question, with a rarity: Common, Rare or Legendary.
- **Act 3 — The real action.** They call YES on a card. They sign one transaction in Solflare. A real mainnet bet goes through, and the explorer link is shown.
- **Act 4 — Safety.** The app blocks an 11th free pack, a bet under $5, a bet on a closed market, and betting from a blocked country. Each block shows a clear reason.
- **Act 5 — Control returns.** They cash out early from their collection, or claim winnings after the card settles.
- **Close.** "Solana already has real prediction markets. What it lacked was a fun front door for beginners. Rip is that front door."

---

## 3. Problem

**Tiny scenario:** A new user sees "Will BTC be above $100k on Friday? YES 0.23 / NO 0.78" next to 300 other markets. They don't know that 0.23 means a 23% chance, or that $5 on YES pays about $21.70 if it hits. So they bet nothing.

**Why it happens:** Prediction market apps are built like trading terminals. They show everything at once and explain nothing. There is no guided, fun first step.

**Who feels it and how often:** Crypto users who have heard of Polymarket or Kalshi but never placed a bet. It happens on every first visit.

---

## 4. Insight and core guarantee

**Insight:** You can't make markets simpler, but you can make *choosing* simpler. A pack picks five markets for you, and rarity turns odds into something anyone understands.

**Core guarantee:** **Rip never holds user money. Every real bet, cash-out and claim is signed by the user's own wallet.**

---

## 5. The gap

**Ecosystem today:** Jupiter, World and DFlow give access to real prediction markets on Solana. Telegram bots (Jupiter's bot, ROOMS, ProphetZero) put markets inside chat. Jupiter also has pack opening, but for collectible cards, not bets.
**What's missing:** a game-like front door that teaches beginners and picks markets for them.

| Existing project / tool | What it owns | How we differ / compose with it |
|---|---|---|
| Jupiter Prediction API | Real markets + liquidity (Polymarket, Kalshi) | We build on it. Jupiter is the engine, Rip is the front door. |
| World (in Phantom) | Solana-native prediction market | Rip is a discovery/game layer, not a market venue. |
| Prediction Telegram bots | Trading in chat | Rip is visual and teaches beginners. |
| Jupiter / Collector Crypt packs | Packs of collectible cards | Same pack habit, applied to prediction markets. |

**We must not be:** another trading terminal, another market list, another Telegram bot.

---

## 6. Users and jobs to be done

| User | Needs | Success looks like |
|---|---|---|
| Beginner crypto user | A fun, low-pressure way to try prediction markets | Opens a pack, understands rarity, places a first $5 bet |
| Casual bettor | Quick picks without scrolling hundreds of markets | Opens daily packs, keeps cards they like, cashes out |
| **Judge** | No signup, works from any country, honest limits | Opens a practice pack and sees the full loop in ≤ 90 seconds at `/judge` |

**Primary user story:** As a beginner, I want the app to pick a few real markets for me and explain them simply, so that I can place my first bet without feeling lost.

---

## 7. Goals and non-goals

**Goals**
- **G1 (Real):** Real mainnet bets, cash-outs and claims through Jupiter's Prediction API, signed by the user's wallet.
- **G2 (Beginner-friendly):** First-visit guide, practice pack, docs page, plain-language cards.
- **G3 (Fun):** Pack opening with rarity and a reveal animation.

**Non-goals (this build will not):**
- Create our own markets or run our own market engine (pm-AMM dropped, see §16).
- Hold user funds, custody keys, or charge fees.
- Support leverage or perps.
- Build a mobile app (the web app must work on mobile browsers).

---

## 8. Product principles

1. **Fail closed.** Unknown order status is never shown as "filled". Unknown market state blocks betting.
2. **Real over mocked.** Demo data is always labelled `DEMO MODE` (§17).
3. **User signs everything.** The server builds nothing it can sign itself. No private keys on the server.
4. **Plain words.** Every number on a card has a plain-English line next to it ("about a 23% chance", "$5 → $21.70 if YES").
5. **Respect the engine's rules.** Jupiter blocks some countries; Rip blocks real betting from those countries too (§11 INV-6).

---

## 9. Core flow and user journeys

**End-to-end flow:**
1. User lands on the home page. First visit → the guide opens (skippable).
2. User connects a wallet (Solflare shown first, Phantom supported) and signs a log-in message (free, not a transaction).
3. First pack ever is a **practice pack** (fake $100 balance).
4. User opens a pack → 5 cards reveal with rarity.
5. For each card: **Keep** (call YES or NO) or **Burn** (discard).
6. Real pack: keeping a card = a real bet (min $5 USDC). User signs in wallet. App shows explorer link and order status.
7. Collection page shows live cards with current value, updated every 15 seconds.
8. User can **Cash out** (sell) a live card, or **Claim** once a card settles as WON.

**Journey A — happy path:** Land → guide → connect Solflare → sign log-in → open practice pack → keep 1 card (YES, $10 fake) → open real pack → keep a Rare card, YES, $5 → sign → "Bet placed ✓" + explorer link → Collection shows it with live value.

**Journey B — blocked paths:** 11th pack today → "No free packs left. New packs at 00:00 UTC." · $3 bet → "Minimum bet is $5." · market closed → "This market is closed." · US/South Korea IP → real betting off, practice still works · wallet has under $5 USDC → "Not enough USDC" + how to get some (docs link).

**Journey C — control returns:** Collection → Cash out → sign → card shows "Cashed out $X". Settled WON card → Claim → sign → "Claimed $X". Settled LOST card → shows "Lost", no action.

---

## 10. Functional requirements

| ID | Pri | Requirement | Acceptance criteria |
|---|---|---|---|
| FR-AUTH-001 | P0 | Wallet connect with Solflare (listed first) and Phantom via Solana wallet adapter. | Both wallets appear; Solflare is first. |
| FR-AUTH-002 | P0 | Sign-in with Solana: server issues a one-time nonce, wallet signs a message, server verifies the ed25519 signature and returns a JWT. | Valid signature → token. Wrong signature, reused nonce or nonce older than 5 min → `auth_failed`. |
| FR-AUTH-003 | P0 | One user record per wallet address. | Signing in twice with the same wallet does not create a second user. |
| FR-GUIDE-001 | P0 | First-visit guide: 4 screens (what a prediction market is; rarity; keep or burn; cash out or claim). Skip on every screen. | Shows on first visit only; Skip closes it; "How it works" link reopens it; choice saved per browser and per user. |
| FR-PACK-001 | P0 | 10 free packs per wallet per UTC day. Packs are always free; you only pay when you bet. | 11th open the same UTC day → `pack_limit_reached`. Count resets at 00:00 UTC. |
| FR-PACK-002 | P0 | A pack has 5 different open markets from the market pool (§11). | No duplicates in a pack; all markets `status=open` and closing more than 1 hour from now. |
| FR-PACK-003 | P0 | Rarity from YES price: Common ≥ $0.70, Rare $0.30–$0.69, Legendary < $0.30. | Unit tests cover the boundaries 0.30 and 0.70. |
| FR-PACK-004 | P0 | Pack odds: each pack has at least 1 Rare or Legendary when the pool has one. | Seeded test (§19) proves it. |
| FR-PACK-005 | P0 | Reveal animation: cards flip one by one; Legendary gets a stronger effect. | Works at 390px; respects `prefers-reduced-motion`. |
| FR-PACK-007 | P1 | Pack picker: Mixed (Jupiter trending), Sports, Crypto or Politics. Draws from that category's live pool (§16). | Theme saved on the pack; Mixed is the default; seed 42 + Mixed gives the same pack as before. |
| FR-PACK-006 | P0 | Each card shows: question, rarity, YES and NO price, plain-English chance, payout example for $5, close time, category, and source (Polymarket or Kalshi). | All fields visible on a 390px screen. |
| FR-PRAC-001 | P0 | A user's first pack is a practice pack with a fake $100 balance. A "Practice pack" button also allows more practice packs that don't count toward the daily 10. | Practice bets never call Jupiter order endpoints; UI shows `PRACTICE` on every practice card. |
| FR-PRAC-002 | P0 | Practice cards track value with live sell prices, and settle WON/LOST when the market result appears. | Value changes when prices change; result updates the card. |
| FR-BET-001 | P0 | Real bet: server calls Jupiter `POST /orders` (USDC, min $5), returns the base64 transaction; client has the wallet sign it and sends it through Helius RPC. | A real mainnet bet completes and shows its explorer link. |
| FR-BET-002 | P0 | Order status polling via `GET /orders/status/{orderPubkey}` until `filled` or `failed` (max 60 s). | Status shown in UI; unknown status after 60 s shows "Still processing — check Collection", never "filled". |
| FR-BET-003 | P0 | Bet amount input: min $5, max $50 per bet (our cap). | $4.99 → `bet_too_small`; $50.01 → `bet_too_large`. |
| FR-BET-004 | P0 | USDC balance check before building an order. | Balance < amount → `insufficient_usdc` + docs link. |
| FR-COL-001 | P0 | Collection page: real cards from Jupiter `GET /positions?ownerPubkey=`, practice cards from our DB. Refresh every 15 s. | Shows value, status (Live / Won / Lost / Cashed out / Claimed). |
| FR-COL-002 | P0 | Cash out: Jupiter `DELETE /positions/{positionPubkey}` → sign → send. | Position disappears from open positions after confirmation. |
| FR-COL-003 | P0 | Claim: Jupiter `POST /positions/{positionPubkey}/claim` → sign → send. | Claimed card shows "Claimed $X". Markets that auto-settle show "Paid out". |
| FR-GEO-001 | P0 | Real betting is disabled for US, South Korea and Australia IPs (mirrors Jupiter's rule). Practice and Judge Mode stay available. | Request from a US IP to any real-bet endpoint → `region_blocked`. |
| FR-DOCS-001 | P0 | `/docs` page: How Rip works, Rarity, Practice vs real, How cards settle, Getting USDC + SOL, Fees (Rip charges none; Jupiter's pricing applies), Risks, FAQ. | Linked from header and footer. Plain words. |
| FR-JDG-001 | P0 | Judge Mode `/judge`: no wallet needed, opens a practice pack with live markets (or fixtures in DEMO MODE), and walks the full loop. | Works from a US IP, with no signup or payment. |
| FR-UI-001 | P0 | Persistent banner: `REAL · SOLANA MAINNET`, `PRACTICE`, or `DEMO MODE`. | Banner always matches the data source. |
| FR-SHARE-001 | P1 | Share a pull: download a PNG of the revealed pack + "Share on X" link with text. | Image shows the 5 cards and rarity. |
| FR-LB-001 | P1 | Weekly leaderboard by practice profit (Monday 00:00 UTC week). | Only settled or cashed-out practice cards count; judge sessions excluded. |
| FR-LB-002 | P1 | Real tab: all-time realized profit from bets placed through Rip, after Jupiter fees, from Jupiter `GET /history`. Opt-in per wallet, off by default. | Counts only positions in Rip's `realBets`; settled = sold, claimed or lost; needs at least 1 settled bet; empty in DEMO MODE; never reads a wallet that has not opted in. |

---

## 11. Domain rules and invariants

- **INV-1 (no custody):** The server never holds private keys and never signs user transactions. Real bets, cash-outs and claims are signed in the user's wallet only.
- **INV-2 (money units):** All money is an integer in USDC micro-units (1 USDC = 1,000,000). No floats in money math. Display values are made at the edge.
- **INV-3 (pack quota):** "Check free packs left and use one" is one atomic MongoDB update (`findOneAndUpdate` with `packsUsedToday < 3` in the filter). Two parallel opens can never both use the 3rd pack.
- **INV-4 (one-time nonce):** A sign-in nonce is used once and expires after 5 minutes. Atomic delete-on-use.
- **INV-5 (fail closed on status):** An order is "filled" only when Jupiter returns `filled`. Anything else (`pending`, error, timeout) is never shown as filled.
- **INV-6 (region):** Real-bet endpoints (`/v1/bets/*`, cash out, claim) reject US, KR and AU IPs with `region_blocked`. Unknown country → allowed only if the IP lookup fails closed to "unknown"; treat unknown as allowed (Jupiter still enforces its own rule on its side). Log it.
- **INV-7 (only Jupiter endpoints we list):** The Jupiter client may call only: `GET /events`, `GET /markets/{id}`, `POST /orders`, `GET /orders/status/{id}`, `GET /positions`, `DELETE /positions/{id}`, `POST /positions/{id}/claim`.
- **INV-8 (market freshness):** Never build an order for a market that is not `open` or closes in under 1 hour. Re-fetch the market right before building the order.

**Card state machine:** `revealed → {burned | kept_practice | bet_pending}` · `bet_pending → {live | bet_failed}` · `live → {cashed_out | won | lost}` · `won → claimed` (or `paid_out` if auto-settled). Illegal transitions throw. Every transition is logged with timestamp.

**Error codes** (each response: `{ code, message, retryable, nextAction }`):

| Code | When | Retryable | Next action |
|---|---|---|---|
| `auth_failed` | Bad signature, reused or expired nonce | yes | Sign in again |
| `auth_required` | No or invalid JWT | yes | Connect wallet |
| `pack_limit_reached` | 11th free pack in a UTC day | no | Come back after 00:00 UTC or open a practice pack |
| `pool_empty` | Not enough open markets to make a pack | yes | Try again in a minute |
| `bet_too_small` | Amount < $5 | no | Raise to $5 |
| `bet_too_large` | Amount > $50 | no | Lower to $50 |
| `insufficient_usdc` | Wallet USDC < amount | no | Add USDC (docs link) |
| `market_closed` | Market not open or closes in < 1 h | no | Pick another card |
| `region_blocked` | US, KR or AU IP on a real-bet endpoint | no | Use practice mode |
| `order_failed` | Jupiter returned `failed` | yes | Try again |
| `order_unknown` | Status unknown after 60 s | yes | Check Collection later |
| `upstream_unavailable` | Jupiter or Helius down / timed out | yes | Try again |
| `illegal_transition` | Card state change not allowed | no | Refresh |
| `rate_limited` | Too many auth or pack requests from one IP | yes | Wait a minute |
| `real_disabled` | Real bet, cash out or claim asked in DEMO MODE | no | Open a practice pack |
| `invalid_request` | Input fails validation | no | Check the input |
| `not_found` | Unknown route, pack, card or market | no | Go back |
| `internal_error` | Unexpected server error (logged) | yes | Try again |

---

## 12. Non-functional requirements

- **Security:** Jupiter API key and JWT secret stay on the server. Helius RPC key is the only key in the browser, restricted to our domain in the Helius dashboard. Validate all inputs (zod). Rate limit auth and pack endpoints.
- **Reliability:** Jupiter calls have a 10 s timeout and 1 retry on network errors only (never on POST /orders). Market pool cached for 60 s.
- **Performance (targets):** Pack opens in < 2 s with a warm cache.
- **Accessibility and mobile:** Works at 390px; keyboard reachable; clear empty, loading and error states; `prefers-reduced-motion` respected.
- **Setup:** Clean clone to running in demo mode in ≤ 5 minutes with no keys.

---

## 13. Architecture

```
React client (Vercel) ──► Express API (Render, Frankfurt) ──► Jupiter Prediction API (markets, orders, positions)
       │                         │
       │                         └──► MongoDB Atlas (users, nonces, packs, practice bets)
       └──► Helius RPC (send + confirm user-signed transactions, read USDC balance)
```

- **Stack:** React + Vite (JavaScript), plain CSS (no Tailwind), Node + Express, MongoDB with Mongoose. npm workspaces: `client/`, `server/`.
- **Components:**
  - `server/src/jupiter/` — Jupiter client (only INV-7 endpoints) + fixture client for DEMO MODE.
  - `server/src/core/` — pure logic: rarity, pack picking (seeded RNG), money math, card state machine, payout math.
  - `server/src/auth/` — nonce + signature check + JWT.
  - `server/src/geo/` — IP → country (`geoip-lite`, offline).
  - `client/src/wallet/` — wallet adapter, sign + send through Helius.
- **Trust boundaries:** The server builds unsigned transactions via Jupiter and never signs them. The browser signs. The browser never sees the Jupiter API key.
- **Why Frankfurt:** Jupiter blocks US IPs. The API server must run outside the US (Render Frankfurt). The frontend can be anywhere.
- **DEMO MODE:** If `JUPITER_API_KEY` is missing, the server uses fixture markets from `server/fixtures/markets.json` and disables real bets. The banner shows `DEMO MODE`.

---

## 14. Data model and API contract

**Collections:**
- `users` — `wallet` (unique), `createdAt`, `guideDone` (bool), `packDay` (YYYY-MM-DD UTC), `packsUsedToday` (int), `practiceBalanceMicro` (int, starts 100,000,000), `practiceDone` (bool), `showOnLeaderboard` (bool, default false).
- `nonces` — `nonce` (unique), `wallet`, `createdAt` (TTL 5 min).
- `packs` — `wallet`, `kind` (`real` | `practice` | `judge`), `theme` (`mixed` | `sports` | `crypto` | `politics`), `seed`, `cards[]` (marketId, title, category, provider, yesPriceMicro, noPriceMicro, rarity, closeTime, state), `createdAt`.
- `practiceBets` — `wallet` (or judge session id), `packId`, `marketId`, `side` (yes/no), `amountMicro`, `entryPriceMicro`, `contractsMicro`, `state`, `createdAt`, `settledAt`.
- `realBets` — `wallet`, `packId`, `marketId`, `side`, `amountMicro`, `orderPubkey`, `positionPubkey`, `txSignature`, `status`, `createdAt`. (A record of what Rip started; Jupiter is the truth for positions.)

**Endpoints:**

| Method | Path | Input | Output | Errors |
|---|---|---|---|---|
| GET | `/health` | — | `{ ok, mode: "real" \| "demo" }` | — |
| POST | `/v1/auth/nonce` | `{ wallet }` | `{ nonce, message }` | — |
| POST | `/v1/auth/verify` | `{ wallet, signature, nonce }` | `{ token, user }` | `auth_failed` |
| GET | `/v1/me` | JWT | user + packs left today | `auth_required` |
| POST | `/v1/me/guide-done` | JWT | `{ ok }` | `auth_required` |
| POST | `/v1/me/leaderboard` | JWT, `{ show }` | user (P1, FR-LB-002) | `auth_required` |
| POST | `/v1/packs/open` | JWT, `{ kind: "real" \| "practice", theme? }` | pack | `pack_limit_reached`, `pool_empty` |
| POST | `/v1/packs/:id/cards/:i/burn` | JWT | card | `illegal_transition` |
| POST | `/v1/practice/bets` | JWT, `{ packId, cardIndex, side, amountMicro }` | practice bet | `bet_too_small`, `bet_too_large`, `market_closed` |
| POST | `/v1/practice/bets/:id/cashout` | JWT | practice bet | `illegal_transition` |
| POST | `/v1/bets/build` | JWT, `{ packId, cardIndex, side, amountMicro }` | `{ transaction, txMeta, orderPubkey, positionPubkey }` | `bet_too_small`, `bet_too_large`, `insufficient_usdc`, `market_closed`, `region_blocked`, `upstream_unavailable` |
| POST | `/v1/bets/relay` | JWT, `{ signedTransaction }` (fee payer must be the signed-in wallet) | `{ status, signature }` from Jupiter `POST /execute` | `invalid_request`, `real_disabled`, `upstream_unavailable` |
| POST | `/v1/bets/:orderPubkey/submitted` | JWT, `{ txSignature }` | bet record | `auth_required` |
| GET | `/v1/bets/:orderPubkey/status` | JWT | `{ status }` | `order_unknown` |
| GET | `/v1/collection` | JWT | real positions + practice bets | `upstream_unavailable` |
| POST | `/v1/positions/:pubkey/cashout` | JWT | `{ transaction }` | `region_blocked`, `upstream_unavailable` |
| POST | `/v1/positions/:pubkey/claim` | JWT | `{ transaction }` | `region_blocked`, `upstream_unavailable` |
| POST | `/v1/judge/pack` | `{ theme? }` | practice pack (session id) | `pool_empty` |
| POST | `/v1/judge/bets` | `{ sessionId, cardIndex, side, amountMicro }` | practice bet | `bet_too_small`, `market_closed` |
| GET | `/v1/leaderboard?board=practice\|real` | — | practice: `{ board, weekStart, entries[] }`; real: `{ board, entries[], minSettled }` (P1, FR-LB-001/002) | `rate_limited`, `upstream_unavailable` |

No extra MVP endpoints beyond this table. The P1 endpoints are `/v1/leaderboard` and `POST /v1/me/leaderboard` (§16).

**Jupiter facts (from docs, 2026-12-06):** base `https://api.jup.ag/prediction/v1`, header `x-api-key`. `POST /orders` body: `ownerPubkey`, `marketId`, `isYes`, `isBuy`, `depositAmount` (micro-units string), `depositMint`. Min $5 (`5000000`). Response: base64 `transaction`, `txMeta` (`blockhash`, `lastValidBlockHeight`), `order.orderPubkey`, `order.positionPubkey`. Market `pricing`: `buyYesPriceUsd`, `sellYesPriceUsd`, `buyNoPriceUsd`, `sellNoPriceUsd` in micro-units. Market `status`: open / closed / cancelled; `result`: null / yes / no. USDC mint: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`. API is in beta — verify against live responses at Gate 0 and fix this section if anything differs.

**Verified against live responses (2026-12-06, from the cloud build environment, no API key; evidence: `docs/evidence/jupiter-2026-12-06.md`):**
- `GET /events` and `GET /markets/{id}` answered `200` without an API key. `GET /positions?ownerPubkey=` also answered (empty list). Order endpoints not tested yet (need a key + wallet).
- Prices in `pricing` are JSON **integers** in micro-units (e.g. `"buyYesPriceUsd": 542000`), not strings. Closed markets show `0` prices and a `result`.
- `openTime` / `closeTime` on a market are **unix seconds**. `event.metadata.closeTime` is an ISO string.
- A market's `title` is only the outcome label (e.g. `↓ 40,000`, `Jon Ossoff`). The card question is `event.metadata.title` + ` — ` + market `title` (event title alone when the event has one market).
- `GET /events` pages with `start` / `end` (default 10 events) and returns `pagination.hasNext`. `includeMarkets=true` is needed for markets. `filter=trending` and `provider=kalshi` and `category=` work. The trending feed was all Polymarket; Kalshi markets appear with `provider=kalshi`.
- One event can hold many markets (up to ~50), most of them near-certain (YES under 2¢ or over 98¢).

**From Jupiter's docs (read 2026-12-06; evidence: `docs/evidence/jupiter-docs-2026-12-06.md`), not yet seen live because orders need a key and a wallet:**
- `POST /orders` → `transaction` (base64, may be null), `txMeta { blockhash, lastValidBlockHeight }`, `order { orderPubkey, positionPubkey, contractsMicro, orderCostUsd, ... }`, `executionModel` (`null` for keeper-filled markets). The signed transaction may go to our own RPC (we use Helius) or to `POST /execute`.
- `GET /orders/status/{orderPubkey}` → `{ status, latestEventType, latestSignature, history[] }`. Status is `created`, `partiallyfilled`, `filled` or `failed`. Right after sending it can answer `404 no order history found` — treat as still pending.
- `GET /positions?ownerPubkey=` → `{ data: Position[], pagination }`. Position money fields are **strings** in micro-USD: `contractsMicro`, `totalCostUsd`, `valueUsd` (null once closed), `sellPriceUsd`, `payoutUsd`, `claimedUsd`; plus `pubkey`, `marketId`, `isYes`, `claimable`, `claimed`, `openOrders`, `marketMetadata { title, status, result, closeTime }`.
- `DELETE /positions/{pubkey}` (body `{ ownerPubkey }`) → same shape as `POST /orders` (a sell). `POST /positions/{pubkey}/claim` (body `{ ownerPubkey }`) → `{ transaction, txMeta, position }`. Some markets settle automatically; unclaimed winners are auto-claimed after 24 h.
- Kalshi markets are legacy: buys are rejected with `kalshi_buys_disabled`. Buys from US, KR and AU IPs are rejected with `unsupported_region`. Fees apply to executed buys and sells, not claims.

---

## 15. Sponsor integration and necessity

**Why these sponsors:** Solflare is how users log in and sign every real bet. Helius is how every signed bet, cash-out and claim reaches Solana mainnet.

| Sponsor tool | Job it does in the core path | File(s) |
|---|---|---|
| Solflare | First wallet option; signs log-in message and every real transaction | `client/src/wallet/` |
| Helius RPC | Sends and confirms user-signed transactions; reads USDC balance | `client/src/wallet/send.js`, `server/src/solana/` |
| Jupiter Prediction API (not a sponsor) | Markets, prices, orders, positions | `server/src/jupiter/` |

- **Evaluated and rejected:** pm-AMM (PREDICTSpark bounty). Its open-source program runs on devnet only; mainnet meant deploying an unaudited program and seeding liquidity with our own money. Not enough time or budget before the deadline (§16).
- **Upstream contribution:** none planned.

---

## 16. Decisions log and Gate 0

**Gate 0 — riskiest premise:** "Jupiter's Prediction API returns live open markets and builds a valid order for our API key, from a non-US server."
- Option A (ideal): works from Render Frankfurt with Adesope's API key.
- Option B (fallback): if orders fail, ship with real live market data + practice bets only, labelled honestly in §17.
- Acceptance: `GET /events?includeMarkets=true&filter=trending` returns at least 15 open markets with `pricing`; a $5 order builds and fills from Adesope's wallet.
- **Result:** Part 1 partly checked 2026-12-06 from the cloud build environment without a key: 10 trending events returned 297 markets, 247 open with `pricing` and closing more than 1 hour away. Manual Stop 1 (2026-12-06, 12:46 UTC): Adesope ran the check with his key from Nigeria: 20 trending events → **407 open markets with `pricing`** (≥ 15 required) → part 1 **passes**. Still to check: a $5 order that fills (Manual Stop 2).

**Resolved decisions — do not re-litigate:**

| Date | Decision | Reason / evidence |
|---|---|---|
| 2026-12-04 | Pack-opening prediction market game (Rip). | Beginner-friendly front door is missing on Solana. |
| 2026-12-05 | Packs are free; users pay only when they bet. | Paying twice is a bad deal. |
| 2026-12-05 | 3 free packs per wallet per UTC day; first pack is practice. | Return habit + safe learning. |
| 2026-12-06 | Mainnet only, using Jupiter's Prediction API. pm-AMM dropped. | Close to deadline; mainnet pm-AMM needed money and an unaudited deploy. |
| 2026-12-06 | Min bet $5 (Jupiter rule), max $50 (our cap). | Jupiter docs: "Minimum order is $5". |
| 2026-12-06 | API server hosted in Frankfurt; real betting blocked for US/KR IPs. | Jupiter blocks US and South Korea; we respect it, not route around it. |
| 2026-12-06 | No Rip fees in this build. Fees go in the pitch as "later". | Jupiter builder-fee options not confirmed. |
| 2026-12-06 | Market pool keeps only markets with YES between 2¢ and 98¢. | Live data: most markets inside multi-market events are near-certain; they make dull cards and absurd payouts. |
| 2026-12-06 | A pack prefers 5 markets from 5 different events. | Live data: one event (e.g. BTC price levels) can hold 25+ markets; a pack of five BTC levels is not fun. |
| 2026-12-06 | Pool uses Polymarket markets only; Kalshi markets are left out. Seed 42 IDs re-recorded. | Jupiter docs (2026-12-06): "Kalshi markets are legacy: new buys are rejected with `kalshi_buys_disabled`". A card you can't bet on breaks the core loop. |
| 2026-12-06 | Real betting blocked for US, KR **and AU** IPs. | Jupiter docs (2026-12-06): buy orders from United States, South Korea and Australia are rejected with `unsupported_region`. |
| 2026-12-06 | Signed transactions are sent through Helius (our own RPC), not Jupiter `POST /execute`. | Jupiter docs allow either for keeper-filled orders (`executionModel: null`); Helius is a sponsor and §15 needs it in the core path. |
| 2026-12-06 | Judge Mode accepts an optional `seed` in DEMO MODE only; the judge session id is the pack id. | Repeatable demo recording (§19); no extra endpoint needed. |
| 2026-12-06 | First pack is forced to practice even if `kind: "real"` is asked; practice packs never use the daily quota. | FR-PRAC-001. |
| 2026-12-06 | §14 Jupiter facts corrected (integer prices, unix-second times, outcome-label titles, pagination). | Live responses recorded 2026-12-06. |
| 2026-12-06 | Added error codes `invalid_request`, `not_found`, `internal_error`, `rate_limited`, `real_disabled`. | Needed for validation and unknown ids; every response stays `{ code, message, retryable, nextAction }`. |
| 2026-12-06 | Phase 5 (share a pull, leaderboard) built before Manual Stop 2, ahead of deploy and recording. | Adesope asked for docs, polish and extras first, then a design check, then deploy. Overrides §26/§27 order. |
| 2026-12-06 | Leaderboard ranks practice profit only; real profit is left out. Adds a 7th screen (`/leaderboard`) and one endpoint (`GET /v1/leaderboard`). | Real P&L would publish wallets' real money results and needs a Jupiter positions scan per user. Practice profit is fair and private. |
| 2026-12-06 | Share a pull: PNG drawn in the browser (canvas) + X post intent linking to `/judge`. | No server, no storage, no image hosting. |
| 2026-12-07 | A `bet_pending` card may be rebuilt only when its last order was never sent and Jupiter has no record of it (404); anything else refuses or fails closed. Only a blockhash expiry counts as "did not land". | Pre-deploy review: a cancelled signature left the card stuck forever. Evidence: `docs/reviews/pre-deploy-review-2026-12-07.md`. |
| 2026-12-07 | Free packs raised from 3 to 10 per wallet per UTC day; copy says "Packs are always free. You only pay when you bet." Overrides the 2026-12-05 row. | Adesope: a low cap could drive beginners away; packs cost Rip nothing. |
| 2026-12-07 | Pack picker: Mixed / Sports / Crypto / Politics (FR-PACK-007). Mixed uses `filter=trending`; the others use `GET /events?category=<id>&includeMarkets=true`. | Live check 2026-12-07 without a key: sports 8 events / 27 open markets, crypto 7 / 24, politics 7 / 13 in the first page. Recorded to `server/fixtures/markets-by-category.json` for DEMO MODE. Evidence: `docs/evidence/jupiter-categories-2026-12-07.md`. |
| 2026-12-07 | Real leaderboard tab (FR-LB-002), opt-in, Rip bets only. Overrides the 2026-12-06 "practice only" row. Profit = sum of `realizedPnl` from Jupiter `GET /history?ownerPubkey=` for positions in Rip's `realBets`; settled = `payout_claimed`, `position_lost` or a sell `order_filled`. Cached 60 s, top 50. | Adesope wants competition. Closed positions vanish from `/positions`, so history is the only source; opt-in keeps real money results private by default. `/history` shape is docs-based until a live bet is recorded (Manual Stop 2). |
| 2026-12-07 | The pool now also needs a buyable NO side: both YES and NO prices must be 2¢–98¢. | First live check of the deployed server (Render, real mode): many sports Over/Under and match markets had `buyNoPriceUsd` 0 or 1,000,000, so the NO side showed 0¢ or $1.00 and could not be bet. |
| 2026-12-08 | Signed transactions now go out two ways: the client resends through Helius every 2 s until confirmed or expired, and the server relays the same signed bytes to Jupiter `POST /execute` (`/v1/bets/relay`, fee payer must equal the signed-in wallet). Before reporting "did not land", the client checks the signature status once more. Adds one endpoint. | First live test: three $5 bets in a row ended with "did not land in time" after a single `sendRawTransaction`. Jupiter docs: "submit it, either to `POST /execute` ... or through your own RPC". The server only forwards bytes the user's wallet already signed; it never signs. |
| 2026-12-08 | A deployed build shows `REAL · SOLANA MAINNET` while `/health` is still being checked (retried every 5 s, up to 2 min), instead of a checking or waking label. Server-reported demo still wins; offline shows only after retries fail. | Adesope asked. Render free plan cold starts made the single check fail and showed SERVER OFFLINE while the server was fine. |
| 2026-12-07 | All `/v1` routes share a 300/min per-IP rate limit; real mode requires `CLIENT_ORIGIN` and a `JWT_SECRET` of at least 32 characters. | Security review. |

---

## 17. Real vs mocked

| Part | Real or mocked | How the UI shows it |
|---|---|---|
| Markets and prices | Real (Jupiter, mainnet) | `REAL · SOLANA MAINNET` banner |
| Real bets, cash-outs, claims | Real, user-signed | Explorer link on every action |
| Practice pack bets | Simulated with real prices | `PRACTICE` tag on cards + banner |
| Judge Mode | Simulated bets with real prices | `PRACTICE` banner |
| No API key (local/CI) | Fixture markets | `DEMO MODE` banner, real bets disabled |
| Leaderboard, Practice tab (P1) | Real practice results, simulated money | Page says "practice profit" |
| Leaderboard, Real tab (P1) | Real profit from Jupiter history, opt-in wallets only; empty in DEMO MODE | Tab says "Real profit from bets placed through Rip" |
| Pack picker themes in DEMO MODE | Recorded live category pools | `DEMO MODE` banner |
| Share image (P1) | Drawn in the browser from the pack as opened | Caption on the image |

Fixtures are never silently swapped in when the real API fails. If Jupiter is down in real mode, show `upstream_unavailable`. `REAL_VS_MOCKED.md` copies this table.

---

## 18. Safety lab

Real requests through the real code, each blocked with its code:

| # | Attempt | Expected response |
|---|---|---|
| 1 | Reuse a sign-in nonce | `auth_failed`; no token issued |
| 2 | Open an 11th free pack in one UTC day (also: 2 parallel requests for the 10th) | `pack_limit_reached`; packs used stays 10 |
| 3 | Bet $4.99 | `bet_too_small` |
| 4 | Bet on a market closing in < 1 h or closed | `market_closed` |
| 5 | Real bet request with a US IP (`X-Forwarded-For` test in dev only) | `region_blocked` |
| 6 | Cash out a card owned by another wallet | `auth_required` / not found; nothing built |

Each row has an automated test.

---

## 19. Seeded scenario and success measures

**Seed 42 on `server/fixtures/markets.json` must always produce:** the same 5 market IDs in the same order, with at least 1 Rare or Legendary. The exact IDs are written into the test when fixtures are created and must never change after that. The pool is built at the fixed test time `2026-12-06T12:00:00Z`. Seed 42 gives: `POLY-561975`, `POLY-559652`, `POLY-7475983`, `POLY-5998481`, `POLY-1818696` (Legendary ×4, Common). (Changed once on 2026-12-06 when Kalshi markets were removed from the pool, §16.)

| Measure | Target |
|---|---|
| Time to first revealed pack in Judge Mode | ≤ 30 s |
| Real $5 bet completes end-to-end | Pass, with explorer link |
| Safety lab | 6 of 6 blocked |
| Fresh-clone setup in DEMO MODE | ≤ 5 min |
| Real users before submission | [ ] wallets (count from DB, never guessed) |

---

## 20. Test plan

- **Core unit tests:** rarity boundaries; pack picking (no duplicates, rarity guarantee, seed 42); money math and payout examples; state machine (all legal and illegal transitions); nonce expiry.
- **Concurrency test:** 2 parallel requests for the 3rd pack → exactly one succeeds (INV-3). Runs when `MONGODB_URI_TEST` is set.
- **API tests (supertest):** every safety-lab row; auth flow with a generated keypair (tweetnacl) signing the message.
- **Jupiter client tests:** against recorded fixture responses; checks only INV-7 endpoints are called.
- **Manual checks (Adesope):** real $5 bet, cash out, claim (if a card settles in time).
- Test counts are reported only after they pass.

---

## 21. Product surfaces — 6 screens

1. **Home `/`** — hero, "Open a pack", packs left today, "How it works" link. Guide modal on first visit.
2. **Pack `/pack/:id`** — reveal animation, 5 cards, Keep (YES/NO + amount) or Burn on each.
3. **Collection `/collection`** — live, settled and practice cards; Cash out / Claim buttons.
4. **Docs `/docs`** — FR-DOCS-001 sections.
5. **Judge `/judge`** — no wallet; practice pack with real prices; 3-step guide on screen.
6. **Header + banner** on every page: wallet button, mode banner, links.
7. **Leaderboard `/leaderboard`** (P1, FR-LB-001/002, added §16) — Practice tab (this week's practice profit) and Real tab (opt-in real profit from Rip bets).

---

## 22. Demo script — 3 minutes

| Time | Act | On screen | Line |
|---|---|---|---|
| 0:00–0:20 | Confusing default | A crowded market list | "This is what beginners see. Most leave." |
| 0:20–0:50 | New way | Guide → connect Solflare → open pack → cards flip | "Rip picks five real markets for you. Rarity tells you the odds." |
| 0:50–1:40 | Real action | Keep a Rare card, YES $5 → sign → explorer link | "That's a real mainnet bet, signed in my wallet." |
| 1:40–2:10 | Safety | 11th pack blocked, $3 bet blocked | "Rules are enforced, with plain reasons." |
| 2:10–2:40 | Control returns | Collection → Cash out → sign | "Cash out any time, or claim when it settles." |
| 2:40–3:00 | Close | Home + docs | "Solana has real prediction markets. Rip is the fun front door." |

Recording rule: record each act the moment it works. The real bet is shown uncut.

---

## 23. Judge experience

- **First 10 s:** banner + hero line + "Open a practice pack" button.
- **First 60 s:** they open a pack, see rarity, keep a card, and see its live value.
- **60-second judge path (goes in README):**
  1. Open `/judge` → press **Open practice pack**.
  2. Keep one card (YES or NO) → see the payout example.
  3. Open the demo video at 0:50 to see a real mainnet bet + explorer link.
  4. Read `REAL_VS_MOCKED.md`.

---

## 24. Rubric → evidence

The main question is "could this be a real product that people will actually use?"

| Criterion | Evidence |
|---|---|
| Real user and problem | §3, guide, practice pack, docs page |
| Working end-to-end demo | Real bet + cash out in video; live site |
| Why Solana | $5 bets need tiny fees and fast settlement; Jupiter markets live on Solana |
| Quality of execution | Tests, safety lab, 390px screenshots, honest limits |

---

## 25. Positioning and judge Q&A

**Positioning statement:**
> Solana already has real prediction markets through Jupiter, World and DFlow. What it lacked was a fun, simple front door for beginners. Rip turns markets into free card packs, explains every card in plain words, and lets people bet for real from their own wallet.

- *How is this different from Jupiter's prediction page?* Jupiter shows every market at once. Rip picks five for you, explains them, and lets you practice first.
- *What's real?* §17 — markets, prices, bets, cash-outs and claims are real on mainnet. Practice and Judge Mode are simulated.
- *Do you hold user funds?* No. Every transaction is signed by the user's wallet.
- *How will Rip make money?* Later: a small fee per bet, once a builder-fee option is confirmed. None in this build.
- *Why not pm-AMM?* Mainnet deployment needed an unaudited program and our own liquidity. We chose real markets that already exist.
- *What didn't you finish?* See ROADMAP.md.

**Innovation note:** we combine pack-opening game design with existing prediction market infrastructure. We did not invent either. The originality is the beginner loop that joins them.

---

## 26. Scope control

**P0 — must ship:** FR-AUTH-*, FR-GUIDE-001, FR-PACK-*, FR-PRAC-*, FR-BET-*, FR-COL-*, FR-GEO-001, FR-DOCS-001, FR-JDG-001, FR-UI-001.
**P1 — only after P0 is deployed AND recorded:** FR-SHARE-001, FR-LB-001.
**Never in this build (→ ROADMAP.md):** pm-AMM / own markets, Pack Builder, copy-a-pack, Rip fees, leverage/perps, Telegram bot, mobile app.

---

## 27. Build order and phases

The agent builds phases in order without waiting for approval, **as long as each phase passes its acceptance criteria**. After each passing phase: update `PROJECT_STATE.md`, commit, push. It stops only at a **MANUAL STOP** (something only Adesope can do) and gives him a short, simple guide.

### Phase 0 — Foundation + DEMO MODE
- **Goal:** Repo runs end to end in DEMO MODE with no keys.
- **Scope:** npm workspaces (`client/`, `server/`), Vite React client, Express server, Mongoose connection (skipped gracefully when `MONGODB_URI` is missing → in-memory store for DEMO MODE only), `/health`, mode banner, lint + test + build scripts, `npm run verify`, `.env.example` files, fixture markets (≥ 20, mixed rarities, from the §14 shapes), Jupiter client + fixture client, core logic (rarity, seeded picker, money math, state machine) with unit tests.
- **Acceptance:** `npm run verify` passes; `npm run dev` shows the home page with `DEMO MODE` banner; seed 42 test passes.
- **Tests:** core unit tests; Jupiter client tests against fixtures.
- **Then: MANUAL STOP 1** (keys + Gate 0 part 1, see CLAUDE.md §11).

### Phase 1 — Wallet log-in + guide
- **Goal:** User connects Solflare/Phantom, signs in, and sees the first-visit guide.
- **Scope:** FR-AUTH-001..003, FR-GUIDE-001, `/v1/auth/*`, `/v1/me*`, users + nonces models.
- **Acceptance:** auth tests pass (generated keypair); safety lab #1 passes; guide shows once, skippable, reopenable; works at 390px.
- **Tests:** auth API tests, nonce expiry, guide state.

### Phase 2 — Packs, rarity, practice, Judge Mode
- **Goal:** Open packs with reveal animation; practice bets; Judge Mode.
- **Scope:** FR-PACK-*, FR-PRAC-*, FR-JDG-001, pack + practice endpoints, judge endpoints, Pack and Judge screens.
- **Acceptance:** 10/day limit enforced atomically (safety lab #2); practice bet + cash out works; `/judge` works with no wallet; seed 42 stable.
- **Tests:** pack API tests, concurrency test (when test DB set), practice bet tests, safety lab #3, #4.

### Phase 3 — Real bets, collection, cash out, claim
- **Goal:** Real mainnet bet signed in the wallet; collection with live values; cash out; claim.
- **Scope:** FR-BET-*, FR-COL-*, FR-GEO-001, Helius send/confirm, USDC balance check, Collection screen.
- **Acceptance:** all tests pass against recorded Jupiter responses; safety lab #5, #6 pass; UI never shows "filled" without `filled` status.
- **Tests:** bet build tests, status polling tests (filled / failed / timeout), geo tests, ownership tests.
- **Then: MANUAL STOP 2** (deploy + real $5 bet + cash out, see CLAUDE.md §11).

### Phase 4 — Docs page, polish, README, submission files
- **Goal:** Submission-ready.
- **Scope:** FR-DOCS-001, empty/loading/error states, 390px pass, README (judge path, sponsor table), REAL_VS_MOCKED.md, PROJECT_STATE final.
- **Acceptance:** PRD §30 checklist passes except the items that need Adesope.
- **Then: MANUAL STOP 3** (record video, submit).

### Phase 5 — P1 extras (only if Phases 0–4 are done and recorded, and before the internal cutoff)
- FR-SHARE-001, then FR-LB-001.
- Built early on 2026-12-06 at Adesope's request, before Manual Stop 2 (§16).

---

## 28. Deadline plan (WAT)

| When | Work | Gate |
|---|---|---|
| Sun 6 Dec | Phases 0–2; Manual Stop 1 | Packs + practice work in DEMO and with live markets |
| Mon 7 Dec | Phase 3; Manual Stop 2; Phase 4 | Real $5 bet done and recorded |
| Tue 8 Dec, by 4pm | Video, submit; Phase 5 only if time | Submitted before internal cutoff |

- **After the internal cutoff (Tue 4pm WAT):** fixes only (links, video access, README, secrets).
- **After the deadline (Tue 10pm WAT):** demo stays live; no feature commits.

---

## 29. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Jupiter API differs from docs (beta) | Critical | Gate 0 at Manual Stop 1; fix §14 from real responses |
| Cloud build env can't reach api.jup.ag (allowlist / US IP) | High | Build and test with fixtures; Adesope verifies live calls |
| Server deployed in a US region gets blocked | High | Render Frankfurt only (§13) |
| Judges in the US can't bet for real | Medium | Judge Mode + video shows the real bet |
| Not enough real users | Medium | Share on X + Discord after Manual Stop 2 |
| Scope creep | High | ROADMAP.md; P0 first |

---

## 30. Definition of finished

- [ ] A stranger can open the live site and complete the practice loop.
- [ ] A real $5 bet works end-to-end, with explorer link shown.
- [ ] Cash out works on mainnet.
- [ ] Every safety-lab row is blocked with the right code (6 of 6).
- [ ] Every invariant in §11 has a passing test.
- [ ] Clean clone → install → verify passes; DEMO MODE quickstart works as written.
- [ ] Video shows every act; the real bet is uncut.
- [ ] §17, REAL_VS_MOCKED.md, UI banners, README and submission all agree.
- [ ] PROJECT_STATE.md is current.

---

## 31. Submission fields and deliverables

| Field | Answer / source |
|---|---|
| Overview | §1 |
| Problem | §3 |
| How it works | §9, §13 |
| Sponsor use | §15 |
| What's real | §17 |
| What was built during the hackathon | Everything (new project, started 2026-12-06) |
| Current functionality | only what passed §30 |
| Future | ROADMAP.md + §32 |
| Repo / Live / Video | [links] |
| Screenshots | pack reveal with a Legendary; real bet + explorer link; collection with cash out |

---

## 32. Future story

- **Roadmap:** Pack Builder (anyone makes themed packs and earns a cut), builder fee per bet, copy-a-pack and share.
- **Why others will need this:** Every prediction market wants more beginners. Rip can be the front door for any of them.

---

## 33. Open questions

| # | Question | Owner | Decide by |
|---|---|---|---|
| 1 | Does Jupiter's live response match §14 (fields, units, USDC accepted)? | Adesope (Manual Stop 1) | Sun 6 Dec |
| 2 | Is the Jupiter API key free and what are its rate limits? | Adesope | Sun 6 Dec |
| 3 | Does Jupiter offer a builder/referral fee? (pitch only) | Adesope | Tue 8 Dec |
