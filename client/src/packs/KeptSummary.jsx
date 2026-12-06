import { formatUsd } from "../format.js";

const STATE_LABELS = { live: "Live", won: "Won", lost: "Lost", cashed_out: "Cashed out" };

export function KeptSummary({ bet, busy, onCashOut }) {
  return (
    <div className="kept">
      <p>
        <strong>{STATE_LABELS[bet.state] ?? bet.state}</strong> · {bet.side.toUpperCase()} {formatUsd(bet.amountMicro)} · if it
        wins: {formatUsd(bet.contractsMicro)}
      </p>
      {bet.state === "cashed_out" ? (
        <p>Cashed out {formatUsd(bet.cashoutMicro)}</p>
      ) : (
        <p>Value now: {bet.valueMicro === null ? "unknown" : formatUsd(bet.valueMicro)}</p>
      )}
      {onCashOut && bet.state === "live" && (
        <button type="button" className="button button--ghost" disabled={busy} onClick={onCashOut}>
          Cash out
        </button>
      )}
    </div>
  );
}
