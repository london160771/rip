# Rip

**Open packs. Pull real prediction markets. Call YES or NO.**

Rip is a pack-opening game on Solana mainnet. Open free packs of live prediction markets, see each card's rarity from its odds, bet YES or NO with USDC from your own wallet, then cash out early or claim when it settles.

[Live demo](https://rip-vert.vercel.app) · [Judge Mode](https://rip-vert.vercel.app/judge) · [Demo video](https://youtu.be/VPxvbw9RRW8) · Tests: 173 passing

> Built for the Solana Foundation **Perps and Prediction Markets** hackathon. Requirements: [`PRD.md`](PRD.md). Progress: [`PROJECT_STATE.md`](PROJECT_STATE.md).

## The problem
Beginners open a prediction market site, see hundreds of markets with prices like "0.23", and leave. Nobody explains that 0.23 means about a 23% chance, or that $5 on YES would pay about $21.73 if it hits. Nobody picks a good place to start, so they bet nothing.

Prediction market apps are built like trading terminals. They show everything at once and explain nothing.

## The idea
You can't make markets simpler, but you can make *choosing* simpler. A pack picks five real markets for you, and rarity turns odds into something anyone understands.

**Rip never holds your money.** Every real bet, cash-out and claim is signed by your own wallet.

## What it does
`OPEN PACK → SEE RARITY → CALL YES / NO → CASH OUT OR WAIT → CLAIM`

- **Free packs:** 10 per day, 5 real markets each. Packs are always free. You only pay when you bet.
- **Pick a theme:** Mixed (trending), Sports, Crypto or Politics.
- **Rarity from odds:** Common (likely), Rare (could go either way), Legendary (long shot, big win).
- **Practice first:** your first pack uses $100 of fake money with real prices.
- **Real bets on mainnet:** $5 to $50 USDC, signed in your wallet.
- **Cash out or claim** from your collection, with live values every 15 seconds.

## New here? Your first five minutes
You need a phone or computer browser and, for real bets later, the Solflare wallet. Practice needs nothing.

1. **Look around first.** Open the site. A short guide pops up on your first visit and explains odds, rarity and payouts in four steps. You can reopen it any time from **How it works**.
2. **Try it with no wallet.** Open **Judge Mode**, open a practice pack and keep one card. No account, no real money.
3. **Connect your wallet.** Press **Select Wallet**, pick Solflare (or Phantom), then **Sign in (free)**. Signing in is a message, not a transaction. It costs nothing.
4. **Open your first pack.** It is always a practice pack with $100 of fake money and real prices. Keep a card or two, then watch them in **Collection**.
5. **Get some USDC when you're ready.** Real bets use USDC, plus a little SOL (about 0.01) for network fees. You can buy both inside Solflare. The **Docs** page has a "Getting USDC and SOL" section.
6. **Place a real bet.** Pick a theme, open a pack, pick a card, call YES or NO, choose $5 to $50 and press **Keep**. Approve in your wallet and you get an explorer link.
7. **Cash out or wait.** In **Collection**, sell early at the current price, or wait for the result and press **Claim** if you won.

Tips: start with $5. Common cards win often but pay little; Legendary cards rarely win but pay a lot. You get 10 free packs a day, and practice packs are unlimited. Pick Sports, Crypto or Politics if you only want one kind of market.

## How a pack works
1. **Open.** Pick Mixed, Sports, Crypto or Politics. Rip draws five markets from that live Jupiter pool. It prefers different events, so one pack is never five versions of the same question, and every pack has at least one Rare or Legendary.
2. **Read the card.** Each card shows the question, a chance bar, the YES and NO prices, and what $5 pays on each side, in plain words.
3. **Keep or burn.** Keep a card by calling YES or NO and choosing an amount. Burn the ones you don't want.
4. **Wait or cash out.** A kept card is live. Sell it early at the current price, or wait for the result.
5. **Claim.** A winning card pays $1 for every contract you hold. If you don't claim within 24 hours, Jupiter's keepers claim it for you.

### Rarity is the price of YES

| Rarity | YES price | What it means |
|---|---|---|
| Common | 70¢ and up | Likely to happen, small payout |
| Rare | 30¢ to 69¢ | Could go either way |
| Legendary | under 30¢ | Long shot, big payout |

Example: YES at 23¢ is a Legendary. $5 on YES buys about 21.7 contracts, so it pays about $21.73 if YES wins.

## Judge path, 60 seconds
1. Open `/judge` → **Open practice pack** (no wallet, no signup).
2. Keep one card, YES or NO → see what it pays.
3. Watch the [demo video](https://youtu.be/VPxvbw9RRW8) for a real mainnet bet and cash-out, then check the proof below.
4. Read [`REAL_VS_MOCKED.md`](REAL_VS_MOCKED.md).

## Proof: a real bet on mainnet
On 2026-12-08 we placed a real $5 bet through the live site with Solflare, then cashed it out. Both transactions are on Solana mainnet:

| Step | What happened | Transaction |
|---|---|---|
| Bet | $5 USDC on NO (market `POLY-7431431`). Wallet USDC went from $6.00 to $1.00. Jupiter filled 6 contracts for $4.81. | [Solscan: 5bdYvy…UC8](https://solscan.io/tx/5bdYvyVA2qTUWYokP5mxRpQMfxcZSCeci5WVDybrDyvxkAkSwEJj3HTr8hXBCgsKoKfmECtW4MhARuPUhPSAZUC8) |
| Cash-out | Sold the position. The sell filled 5 seconds later, realized result −$0.40 (spread and fees). | [Solscan: 2gVmse…qAc](https://solscan.io/tx/2gVmseCCJJLTFKX8MfU89i4T8WBbAPiRQQC1CVhk5QyKx4xL1MmA3TbAF3SG19RAhkmtndeRg9xnEL4j6rE7DqAc) |

Both were signed by the user's own wallet; Rip never held the money. Checked on-chain and against Jupiter's `/history`: [`docs/evidence/live-bet-2026-12-08.md`](docs/evidence/live-bet-2026-12-08.md).

## How a real bet works
```
Keep card ──► Rip API builds the order with Jupiter (unsigned)
          ──► Solflare signs it in your browser
          ──► Helius sends it to Solana mainnet
          ──► Rip checks Jupiter until the order is "filled"
          ──► card goes live in your Collection, with an explorer link
```

- The server never holds keys and never signs. It only asks Jupiter for an unsigned transaction for *your* wallet.
- Before building, Rip re-checks the market (open, more than 1 hour to close), the amount ($5 to $50), your USDC balance, and your region.
- A card is shown as live only when Jupiter says `filled`. Anything unknown is shown as still processing, never as a success.
- Cash-out and claim work the same way: Rip confirms the position belongs to your wallet, builds the transaction, and your wallet signs it.

## Safety, tested
Every one of these is blocked through the real code, with a clear reason and an automated test:

| Attempt | What Rip says |
|---|---|
| Reuse a sign-in message | Sign-in failed, no token |
| Open an 11th free pack today (even two at once) | No free packs left, new packs at 00:00 UTC |
| Bet $4.99 | Minimum bet is $5 |
| Bet on a market that is closed or closes within an hour | This market is closed |
| Real bet from the US, South Korea or Australia | Real betting is not available in your region; use practice mode |
| Cash out someone else's card | Not found, nothing built |

Money is counted in whole USDC micro-units (1 USDC = 1,000,000), never in floating point. A pre-deploy code and security review is in [`docs/reviews/`](docs/reviews/pre-deploy-review-2026-12-07.md).

## Three modes, always labelled
The thin bar at the top of every page says which mode you are in, and it always matches the real data source:

- **`REAL · SOLANA MAINNET`** — live Jupiter markets, real USDC, real transactions.
- **`PRACTICE`** — real live prices, fake money. Your first pack and Judge Mode.
- **`DEMO MODE`** — no API key (local or CI). Recorded markets, real bets off.

If Jupiter is down in real mode, Rip says so. It never quietly swaps in sample data.

## Extras
- **Share a pull:** download a PNG of your pack or post it to X (Pack and Judge pages).
- **Leaderboard:** two tabs at `/leaderboard`. **Practice** ranks this week's practice profit. **Real** ranks real profit from bets placed through Rip, after Jupiter fees, read from Jupiter's trade history. It is opt-in: your real results stay private until you press **Show me on the leaderboard**. Profit from trades outside Rip never counts.
- **Docs:** `/docs` explains rarity, practice vs real, settling, getting USDC, fees and risks.

## What's real
Markets, prices, bets, cash-outs and claims are real on Solana mainnet. Practice and Judge Mode are simulated with real prices. Details: [`REAL_VS_MOCKED.md`](REAL_VS_MOCKED.md).

## Why Rip, not another market list
Solana already has real prediction markets through Jupiter, World and DFlow, and trading bots in Telegram. What it lacked was a fun front door for beginners.

| Already exists | What Rip adds |
|---|---|
| Jupiter Prediction API: real markets and liquidity | Rip builds on it. Jupiter is the engine, Rip is the front door. |
| Market lists and trading terminals | Five picks at a time, explained in plain words |
| Telegram trading bots | A visual game that teaches before you spend |
| Pack opening for collectible cards | The same habit, applied to real prediction markets |

We didn't invent pack opening or prediction markets. The new part is the beginner loop that joins them.

## Sponsor tech
| Tool | What it does | File |
|---|---|---|
| Solflare | Log-in and signing every real bet, cash-out and claim (listed first) | `client/src/wallet/` |
| Helius RPC | Sends and confirms signed transactions; reads USDC balance | `client/src/wallet/send.js`, `server/src/solana/usdcBalance.js` |
| Jupiter Prediction API | Markets, prices, orders, positions | `server/src/jupiter/` |

## Architecture
```
React (Vercel) ──► Express API (Render, Frankfurt) ──► Jupiter Prediction API
      │                    └──► MongoDB Atlas
      └──► Helius RPC (user-signed transactions)
```

- **Client** (`client/`): React 19 + Vite, plain CSS, Solana wallet adapter (Solflare, Phantom).
- **Server** (`server/`): Express 5 + MongoDB. Sign-in with a wallet message (no password), daily pack quota, practice bets, order building, region check.
- **Pure core** (`server/src/core/`): rarity, pack picking, money math, the card state machine. No network or database, fully unit-tested.
- The Jupiter API key stays on the server. Only the API address and the browser Helius address reach the browser.

## Run it locally (DEMO MODE, no keys)
```bash
npm install
npm run dev
```
Open http://localhost:5173. The banner says `DEMO MODE`: markets come from a recording of the live Jupiter API, and real bets are off.

**Real mode:** copy the variable names from `server/.env.example` and `client/.env.example`. The server needs `JUPITER_API_KEY`, `MONGODB_URI`, `JWT_SECRET` (32+ characters), `HELIUS_RPC_URL` and `CLIENT_ORIGIN`; it refuses to start in real mode if any is missing. The client needs `VITE_API_URL` and `VITE_HELIUS_RPC_URL`.

## Tests
`npm run verify` runs lint, tests and the client build. Last run: 173 tests passed (server 135, client 38); 5 MongoDB tests skip when the test database can't be reached. Seed 42 always gives the same pack.

## Known limits
- One real bet and cash-out so far (see [Proof](#proof-a-real-bet-on-mainnet)). No card has settled yet, so claim is tested only against Jupiter's documented response shape.
- Only Polymarket markets (Jupiter has turned off Kalshi buys).
- Real betting is off for the US, South Korea and Australia (Jupiter's rule). Practice and Judge Mode work everywhere.
- Min bet $5 (Jupiter), max $50 (Rip).
- The free server sleeps when idle, so the first visit can take about a minute.

## Project docs
| File | What's in it |
|---|---|
| [`PRD.md`](PRD.md) | Requirements, rules and every decision with its evidence |
| [`PROJECT_STATE.md`](PROJECT_STATE.md) | What is actually done, phase by phase |
| [`REAL_VS_MOCKED.md`](REAL_VS_MOCKED.md) | Exactly what is real and what is simulated |
| [`ROADMAP.md`](ROADMAP.md) | Ideas parked for later |
| [`docs/evidence/`](docs/evidence/) | Raw notes from the live Jupiter API and docs |

## Roadmap
- **Builder fee per bet**, once Jupiter confirms the option.
- **Pack Builder:** anyone makes a themed pack (an AFCON pack, an election pack) and earns a cut.
- **Copy-a-pack:** friends copy your pull and your calls.
- Later: seasonal packs, a Telegram Mini App, alerts when a card settles. Full list in [`ROADMAP.md`](ROADMAP.md).
