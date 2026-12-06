# Rip

**Open packs. Pull real prediction markets. Call YES or NO.**

Rip is a pack-opening game on Solana mainnet. Open free packs of live prediction markets, see each card's rarity from its odds, bet YES or NO with USDC from your own wallet, then cash out early or claim when it settles.

[Live demo](#) · [Judge Mode](#) · [Demo video](#) · Tests: 144 passing

> 🚧 In progress for the Solana Foundation **Perps and Prediction Markets** hackathon. Requirements: [`PRD.md`](PRD.md). Progress: [`PROJECT_STATE.md`](PROJECT_STATE.md).

## The problem
Beginners open a prediction market site, see hundreds of markets with prices like "0.23", and leave. Nobody explains that 0.23 means about a 23% chance, or picks a good place to start.

## What it does
`OPEN PACK → SEE RARITY → CALL YES / NO → CASH OUT OR WAIT → CLAIM`

- **Free packs:** 3 per day, 5 real markets each.
- **Rarity from odds:** Common (likely), Rare (could go either way), Legendary (long shot, big win).
- **Practice first:** your first pack uses fake money.
- **Real bets on mainnet:** min $5 USDC, signed in your wallet. Rip never holds your money.
- **Cash out or claim** from your collection.

## Judge path, 60 seconds
1. Open `/judge` → **Open practice pack** (no wallet, no signup).
2. Keep one card, YES or NO → see what it pays.
3. Watch the demo video at 0:50 for a real mainnet bet: _video link added after recording_.
4. Read [`REAL_VS_MOCKED.md`](REAL_VS_MOCKED.md).

## Extras
- **Share a pull:** download a PNG of your pack or post it to X (Pack and Judge pages).
- **Leaderboard:** this week's practice profit at `/leaderboard`. Real bets stay private.
- **Docs:** `/docs` explains rarity, practice vs real, settling, getting USDC, fees and risks.

## What's real
Markets, prices, bets, cash-outs and claims are real on Solana mainnet. Practice and Judge Mode are simulated with real prices. Details: [`REAL_VS_MOCKED.md`](REAL_VS_MOCKED.md).

## Sponsor tech
| Tool | What it does | File |
|---|---|---|
| Solflare | Log-in and signing every real bet | `client/src/wallet/` |
| Helius RPC | Sends and confirms signed transactions; reads USDC balance | `client/src/wallet/send.js`, `server/src/solana/usdcBalance.js` |
| Jupiter Prediction API | Markets, prices, orders, positions | `server/src/jupiter/` |

## Architecture
```
React (Vercel) ──► Express API (Render, Frankfurt) ──► Jupiter Prediction API
      │                    └──► MongoDB Atlas
      └──► Helius RPC (user-signed transactions)
```

## Run it locally (DEMO MODE, no keys)
```bash
npm install
npm run dev
```
Add keys from `server/.env.example` and `client/.env.example` for real mode.

## Tests
`npm run verify` runs lint, tests and the client build. Last run: 152 tests passed (server 120, client 32); 5 MongoDB tests skip when the test database can't be reached.

## Known limits
- No real mainnet bet recorded yet; it happens at deploy (Manual Stop 2). Order fixtures are partly docs-shaped.
- Only Polymarket markets (Jupiter has turned off Kalshi buys).
- Real betting is off for the US, South Korea and Australia (Jupiter's rule). Practice and Judge Mode work everywhere.
- Min bet $5 (Jupiter), max $50 (Rip).

## Roadmap
Pack Builder for creators · builder fee per bet · share and copy-a-pack. See [`ROADMAP.md`](ROADMAP.md).
