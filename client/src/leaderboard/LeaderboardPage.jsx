import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/authContext.js";
import { ErrorNotice } from "../components/ErrorNotice.jsx";
import { LeaderboardTable } from "./LeaderboardTable.jsx";
import { RealOptIn } from "./RealOptIn.jsx";
import { useLeaderboard } from "./useLeaderboard.js";

const WEEK_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const BOARDS = [
  { id: "practice", label: "Practice" },
  { id: "real", label: "Real" },
];

function boardLede(board, data) {
  if (board === "real") {
    return "Real profit from bets placed through Rip, after Jupiter fees. Counts cashed-out, claimed and lost cards. Only players who switch it on appear.";
  }
  const since = data ? `, since Monday ${WEEK_FORMAT.format(new Date(data.weekStart))} (UTC)` : "";
  return `This week's practice profit${since}. Only cashed-out and settled practice cards count.`;
}

export function LeaderboardPage() {
  const { wallet } = useAuth();
  const [params, setParams] = useSearchParams();
  const board = params.get("board") === "real" ? "real" : "practice";
  const [reloadKey, setReloadKey] = useState(0);
  const { data, error } = useLeaderboard(board, reloadKey);

  return (
    <main className="page">
      <h1>Leaderboard</h1>
      <div className="theme-picker board-tabs" role="tablist" aria-label="Leaderboard">
        {BOARDS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={board === item.id}
            className={board === item.id ? "theme-option theme-option--on" : "theme-option"}
            onClick={() => setParams(item.id === "real" ? { board: "real" } : {})}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="page-lede board-lede">{boardLede(board, data)}</p>
      {board === "real" && <RealOptIn onChanged={() => setReloadKey((key) => key + 1)} />}
      <ErrorNotice error={error} />
      {!data && !error && <p className="notice">Loading…</p>}
      {data && data.entries.length === 0 && (
        <p className="notice">
          {board === "real" ? "No real results on the board yet." : "No settled practice cards yet this week. Be the first."}
        </p>
      )}
      {data && data.entries.length > 0 && <LeaderboardTable entries={data.entries} myWallet={wallet} />}
    </main>
  );
}
