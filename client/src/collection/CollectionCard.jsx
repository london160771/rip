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

function outcomeFigure(item, practice) {
  if (item.state === "cashed_out") return ["Cashed out", moneyOrDash(item.cashoutMicro)];
  if (item.state === "claimed") return ["Claimed", moneyOrDash(item.claimedMicro)];
  if (item.state === "won") return ["Winnings", moneyOrDash(practice ? item.contractsMicro : item.payoutMicro)];
  if (item.state === "paid_out") return ["Paid out", "To your wallet"];
  if (item.state === "lost") return ["Result", "This card lost"];
  return ["Value now", moneyOrDash(item.valueMicro)];
}

export function CollectionCard({ item, practice, busy, error, lastSignature, onCashOut, onClaim }) {
  const [outcomeLabel, outcomeValue] = outcomeFigure(item, practice);
  const figures = [
    ["Your call", item.side.toUpperCase()],
    ["Paid", moneyOrDash(practice ? item.amountMicro : item.costMicro)],
    ["Pays if it wins", formatUsd(item.contractsMicro ?? 0)],
    [outcomeLabel, outcomeValue],
  ];
  return (
    <li className={`position position--${item.state}`}>
      <div className="position-main">
        <div className="position-tags">
          <span className={`state state--${item.state}`}>
            <span className="state-dot" aria-hidden="true" />
            {STATE_LABELS[item.state] ?? item.state}
          </span>
          {item.rarity && (
            <span className={`rarity rarity--${item.rarity}`}>
              <span className="rarity-gem" aria-hidden="true" />
              {RARITY_LABELS[item.rarity]}
            </span>
          )}
          {practice && <span className="tag tag--practice">PRACTICE</span>}
        </div>
        <h3 className="position-title">{item.title}</h3>
      </div>
      <dl className="position-figures">
        {figures.map(([label, value]) => (
          <div key={label} className={label === "Your call" ? `figure figure--${item.side}` : "figure"}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="position-actions">
        {onCashOut && item.state === "live" && (
          <button type="button" className="button button--ghost button--small" disabled={busy} onClick={onCashOut}>
            {busy ? "Working…" : "Cash out"}
          </button>
        )}
        {onClaim && item.state === "won" && (
          <button type="button" className="button button--small" disabled={busy} onClick={onClaim}>
            {busy ? "Working…" : "Claim"}
          </button>
        )}
        {lastSignature && <ExplorerLink signature={lastSignature}>Done · view on explorer</ExplorerLink>}
      </div>
      <ErrorNotice error={error} />
    </li>
  );
}
