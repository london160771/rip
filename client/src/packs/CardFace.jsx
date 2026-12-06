import { EXAMPLE_BET_MICRO, PROVIDER_LABELS, RARITY_HINTS, RARITY_LABELS } from "../config.js";
import { formatUsd } from "../format.js";
import { payoutMicro, priceInCents } from "../money.js";

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function CardFace({ card, practice }) {
  return (
    <div className="card-face">
      <div className="card-top">
        <span className={`rarity rarity--${card.rarity}`}>{RARITY_LABELS[card.rarity]}</span>
        {practice && <span className="tag tag--practice">PRACTICE</span>}
      </div>
      <h3 className="card-question">{card.title}</h3>
      <p className="card-chance">
        About a <strong>{card.chanceYesPercent}%</strong> chance of YES · {RARITY_HINTS[card.rarity]}
      </p>
      <div className="card-prices">
        <div className="price price--yes">
          <span>YES</span>
          <strong>{priceInCents(card.yesPriceMicro)}</strong>
          <small>
            {formatUsd(EXAMPLE_BET_MICRO)} → {formatUsd(payoutMicro(EXAMPLE_BET_MICRO, card.yesPriceMicro))}
          </small>
        </div>
        <div className="price price--no">
          <span>NO</span>
          <strong>{priceInCents(card.noPriceMicro)}</strong>
          <small>
            {formatUsd(EXAMPLE_BET_MICRO)} → {formatUsd(payoutMicro(EXAMPLE_BET_MICRO, card.noPriceMicro))}
          </small>
        </div>
      </div>
      <p className="card-meta">
        Closes {DATE_FORMAT.format(new Date(card.closeTime))} · {card.category} · {PROVIDER_LABELS[card.provider] ?? card.provider}
      </p>
    </div>
  );
}
