export const DOCS_SECTIONS = [
  {
    id: "start",
    title: "Your first five minutes",
    paragraphs: [
      "You need a phone or computer browser. Practice needs nothing else. Real bets later need the Solflare wallet (Phantom works too).",
    ],
    steps: [
      "Read the short guide that opens on your first visit. You can reopen it any time from How it works.",
      "Try it with no wallet: open Judge Mode, open a practice pack and keep one card. No account, no real money.",
      "Press Select Wallet, pick Solflare, then Sign in (free). Signing in is a message, not a transaction. It costs nothing.",
      "Open your first pack. It is always a practice pack with $100 of fake money and real prices. Keep a card or two and watch them in Collection.",
      "When you're ready, get some USDC and a little SOL (about 0.01) for network fees. See Getting USDC and SOL below.",
      "Place a real bet: open a pack, pick a card, call YES or NO, choose $5 to $50 and press Keep. Approve in your wallet and you get an explorer link.",
      "In Collection, cash out early at the current price, or wait for the result and press Claim if you won.",
    ],
    tips: "Start with $5. Common cards win often but pay little; Legendary cards rarely win but pay a lot. You get 10 free packs a day, and practice packs are unlimited. Use the pack picker to choose Mixed, Sports, Crypto or Politics.",
  },
  {
    id: "how-it-works",
    title: "How Rip works",
    paragraphs: [
      "Rip turns real prediction markets into card packs. Each pack has 5 cards. Each card is one real yes/no question from Polymarket, served through Jupiter's Prediction API on Solana.",
      "Open a pack, look at the cards, then keep the ones you like by calling YES or NO, and burn the rest. Later you can cash out early or wait for the result.",
      "Packs are always free. You get 10 free packs every day (the count resets at 00:00 UTC) and you only pay when you bet.",
      "Pick a theme before you open: Mixed (what's trending), Sports, Crypto or Politics. The pack draws its 5 cards from that category's live markets.",
      "The Leaderboard has two tabs. Practice ranks this week's practice profit. Real ranks real profit from bets placed through Rip, after Jupiter fees. Your real results stay private unless you switch on Show me on the leaderboard.",
    ],
  },
  {
    id: "rarity",
    title: "Rarity",
    paragraphs: [
      "Rarity comes from the YES price, which is roughly the chance people give the event.",
      "Common: YES costs 70¢ or more. Likely to happen, small payout.",
      "Rare: YES costs 30¢ to 69¢. Could go either way.",
      "Legendary: YES costs under 30¢. A long shot with a big payout. Every pack has at least one Rare or Legendary card.",
    ],
  },
  {
    id: "practice",
    title: "Practice vs real",
    paragraphs: [
      "Your first pack is a practice pack with $100 of fake money. Practice cards use real live prices but no real money moves. They show a PRACTICE tag. You can open more practice packs any time; they don't use your 10 free packs.",
      "Real packs use real USDC from your own wallet. Each bet is between $5 and $50. Your wallet signs every bet, cash-out and claim. Rip never holds your money and never has your keys.",
      "The banner at the top always tells you which mode you are in: REAL · SOLANA MAINNET, PRACTICE, or DEMO MODE (sample data, real bets off).",
    ],
  },
  {
    id: "settling",
    title: "How cards settle",
    paragraphs: [
      "Before the market closes you can cash out at the current price. That might be more or less than you paid.",
      "When the market's result is known, a winning card pays $1 for every contract you hold. A losing card pays nothing.",
      "Winning real cards show a Claim button in your Collection. If you don't claim within 24 hours, Jupiter's keepers claim it for you. Some markets pay out automatically; those show as Paid out.",
    ],
  },
  {
    id: "usdc",
    title: "Getting USDC and SOL",
    paragraphs: [
      "Real bets use USDC on Solana. You also need a little SOL (about 0.01) to pay Solana network fees.",
      "In Solflare you can buy USDC and SOL with a card, or swap other tokens to USDC. You can also swap on jup.ag.",
      "Keep at least $5 of USDC for the smallest bet.",
    ],
  },
  {
    id: "fees",
    title: "Fees",
    paragraphs: [
      "Rip charges no fees.",
      "Jupiter charges a small trading fee when a buy or sell fills. It is a little higher for prices near 50¢ and is rounded up to the cent. Claims have no fee.",
      "Solana network fees are tiny and paid in SOL.",
    ],
  },
  {
    id: "risks",
    title: "Risks",
    paragraphs: [
      "You can lose the whole amount you bet. Only bet what you are happy to lose.",
      "Prices move. A cash-out can be worth less than you paid.",
      "Jupiter's Prediction API is in beta. Markets can be delayed, cancelled or settled in ways you don't expect; read each market's rules on Polymarket.",
      "Real betting is not available in the United States, South Korea or Australia (Jupiter's rule). Practice and Judge Mode work everywhere.",
      "Nothing on Rip is financial advice.",
    ],
  },
];

export const FAQ = [
  { question: "Does Rip hold my money?", answer: "No. Your USDC stays in your wallet until you sign a bet. Rip's server builds the transaction through Jupiter, and only your wallet can sign it." },
  { question: "Why do I sign a message when I connect?", answer: "To prove you own the wallet. It is free and does not send a transaction or move funds." },
  { question: "Why can't I bet from my country?", answer: "Jupiter blocks real bets from the United States, South Korea and Australia, and Rip follows the same rule. Practice packs still work." },
  { question: "Why are some markets missing?", answer: "Rip only shows open Polymarket markets that close more than an hour from now and are not already near-certain (YES between 2¢ and 98¢)." },
  { question: "What does “Still processing” mean?", answer: "Your transaction was sent but Jupiter hasn't confirmed the fill yet. Rip never shows a bet as placed until Jupiter says it filled. Check your Collection in a minute." },
  { question: "Can I try it without a wallet?", answer: "Yes. Open Judge Mode at /judge for a practice pack with no wallet and no signup." },
];
