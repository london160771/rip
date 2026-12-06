import { CardFace } from "./CardFace.jsx";
import { KeepForm } from "./KeepForm.jsx";
import { KeptSummary } from "./KeptSummary.jsx";
import { RealBetSummary } from "./RealBetSummary.jsx";
import { ErrorNotice } from "../components/ErrorNotice.jsx";

export function PackCard({ card, index, practice, bet, busy, progress, error, keepDisabledReason, onKeep, onBurn, onCashOut }) {
  return (
    <li className={`pack-card pack-card--${card.rarity}`} style={{ "--reveal-index": index }}>
      <div className="pack-card-inner">
        <CardFace card={card} practice={practice} />
        {card.state === "revealed" && (
          <KeepForm card={card} busy={busy} onKeep={onKeep} onBurn={onBurn} keepDisabledReason={keepDisabledReason} />
        )}
        {card.state === "burned" && <p className="burned">Burned</p>}
        {progress && (
          <p className="progress" role="status">
            {progress}
          </p>
        )}
        {bet && (bet.real ? <RealBetSummary bet={bet} /> : <KeptSummary bet={bet} busy={busy} onCashOut={onCashOut} />)}
        <ErrorNotice error={error} />
      </div>
    </li>
  );
}
