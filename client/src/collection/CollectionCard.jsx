import { RARITY_LABELS } from "../config.js";
import { ExplorerLink } from "../components/ExplorerLink.jsx";
import { ErrorNotice } from "../components/ErrorNotice.jsx";
import { formatUsd } from "../format.js";

const STATE_LABELS = {
  live: "Live",
  won: "Won",
  lost: "Lost",
  cashed_out: "Cashed out",
  claimed: "Claimed",
  paid_out: "Paid out",
};

function moneyOrDash(micro) {
  return micro === null || micro === undefined ? "—" : formatUsd(micro);
}

export function CollectionCard({ item, practice, busy, error, lastSignature, onCashOut, onClaim }) {
  return (
    <li className={`collection-card collection-card--${item.state}`}>
      <div className="collection-top">
        <span className={`state state--${item.state}`}>{STATE_LABELS[item.state] ?? item.state}</span>
        {practice && <span className="tag tag--practice">PRACTICE</span>}
        {item.rarity && <span className={`rarity rarity--${item.rarity}`}>{RARITY_LABELS[item.rarity]}</span>}
      </div>
      <h3 className="card-question">{item.title}</h3>
      <p className="collection-line">
        {item.side.toUpperCase()} · paid {moneyOrDash(practice ? item.amountMicro : item.costMicro)} · pays{" "}
        {formatUsd(item.contractsMicro ?? 0)} if it wins
      </p>
      <p className="collection-line">
        {item.state === "cashed_out" && `Cashed out ${moneyOrDash(item.cashoutMicro)}`}
        {item.state === "claimed" && `Claimed ${moneyOrDash(item.claimedMicro)}`}
        {item.state === "won" && `Winnings: ${moneyOrDash(practice ? item.contractsMicro : item.payoutMicro)}`}
        {item.state === "paid_out" && "Paid out to your wallet automatically."}
        {item.state === "lost" && "This card lost."}
        {item.state === "live" && `Value now: ${moneyOrDash(item.valueMicro)}`}
      </p>
      <div className="collection-actions">
        {onCashOut && item.state === "live" && (
          <button type="button" className="button button--ghost" disabled={busy} onClick={onCashOut}>
            {busy ? "Working…" : "Cash out"}
          </button>
        )}
        {onClaim && item.state === "won" && (
          <button type="button" className="button" disabled={busy} onClick={onClaim}>
            {busy ? "Working…" : "Claim"}
          </button>
        )}
        {lastSignature && <ExplorerLink signature={lastSignature}>Done ✓ view on explorer</ExplorerLink>}
      </div>
      <ErrorNotice error={error} />
    </li>
  );
}
