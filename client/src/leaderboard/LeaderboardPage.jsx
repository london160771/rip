import { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../auth/authContext.js";
import { ErrorNotice } from "../components/ErrorNotice.jsx";
import { formatSignedUsd } from "../format.js";

const WEEK_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const SHORT_WALLET_EDGE = 4;

function shortWallet(wallet) {
  return `${wallet.slice(0, SHORT_WALLET_EDGE)}…${wallet.slice(-SHORT_WALLET_EDGE)}`;
}

export function LeaderboardPage() {
  const { wallet } = useAuth();
  const [state, setState] = useState({ data: null, error: null });

  useEffect(() => {
    let active = true;
    apiRequest("/v1/leaderboard")
      .then((data) => active && setState({ data, error: null }))
      .catch((error) => active && setState({ data: null, error }));
    return () => {
      active = false;
    };
  }, []);

  const { data, error } = state;
  return (
    <main className="page">
      <h1>Leaderboard</h1>
      <p className="page-lede">
        This week's practice profit{data ? `, since Monday ${WEEK_FORMAT.format(new Date(data.weekStart))} (UTC)` : ""}.
        Only cashed-out and settled practice cards count. Real bets stay private.
      </p>
      <ErrorNotice error={error} />
      {!data && !error && <p className="notice">Loading…</p>}
      {data && data.entries.length === 0 && <p className="notice">No settled practice cards yet this week. Be the first.</p>}
      {data && data.entries.length > 0 && (
        <ol className="leaderboard">
          <li className="leaderboard-row leaderboard-row--head" aria-hidden="true">
            <span>#</span>
            <span>Wallet</span>
            <span>Settled</span>
            <span>Profit</span>
          </li>
          {data.entries.map((entry) => (
            <li key={entry.wallet} className={entry.wallet === wallet ? "leaderboard-row leaderboard-row--me" : "leaderboard-row"}>
              <span className="leaderboard-rank">{entry.rank}</span>
              <span className="leaderboard-wallet">{shortWallet(entry.wallet)}</span>
              <span className="leaderboard-bets">{entry.settledBets} {entry.settledBets === 1 ? "card" : "cards"}</span>
              <strong className={entry.profitMicro >= 0 ? "profit profit--up" : "profit profit--down"}>
                {formatSignedUsd(entry.profitMicro)}
              </strong>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
