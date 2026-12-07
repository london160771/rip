import { formatSignedUsd } from "../format.js";

const SHORT_WALLET_EDGE = 4;

function shortWallet(wallet) {
  return `${wallet.slice(0, SHORT_WALLET_EDGE)}…${wallet.slice(-SHORT_WALLET_EDGE)}`;
}

export function LeaderboardTable({ entries, myWallet }) {
  return (
    <ol className="leaderboard">
      <li className="leaderboard-row leaderboard-row--head" aria-hidden="true">
        <span>#</span>
        <span>Wallet</span>
        <span>Settled</span>
        <span>Profit</span>
      </li>
      {entries.map((entry) => (
        <li key={entry.wallet} className={entry.wallet === myWallet ? "leaderboard-row leaderboard-row--me" : "leaderboard-row"}>
          <span className="leaderboard-rank">{entry.rank}</span>
          <span className="leaderboard-wallet">{shortWallet(entry.wallet)}</span>
          <span className="leaderboard-bets">
            {entry.settledBets} {entry.settledBets === 1 ? "card" : "cards"}
          </span>
          <strong className={entry.profitMicro >= 0 ? "profit profit--up" : "profit profit--down"}>
            {formatSignedUsd(entry.profitMicro)}
          </strong>
        </li>
      ))}
    </ol>
  );
}
