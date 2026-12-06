import { EXAMPLE_BET_MICRO, PROVIDER_LABELS, RARITY_HINTS, RARITY_LABELS } from "../config.js";
import { formatUsd } from "../format.js";
import { payoutMicro, priceInCents } from "../money.js";

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function PriceTile({ side, priceMicro }) {
  return (
    <div className={`price price--${side}`}>
      <span className="price-side">{side.toUpperCase()}</span>
      <strong className="price-value">{priceInCents(priceMicro)}</strong>
      <small className="price-payout">
        {formatUsd(EXAMPLE_BET_MICRO)} → {formatUsd(payoutMicro(EXAMPLE_BET_MICRO, priceMicro))}
      </small>
    </div>
  );
}

export function CardFace({ card, practice }) {
  return (
    <div className="card-face">
      <div className="card-top">
        <span className={`rarity rarity--${card.rarity}`}>
          <span className="rarity-gem" aria-hidden="true" />
          {RARITY_LABELS[card.rarity]}
        </span>
        {practice && <span className="tag tag--practice">PRACTICE</span>}
      </div>
      <h3 className="card-question">{card.title}</h3>
      <div className="chance">
        <p className="card-chance">
          About a <strong>{card.chanceYesPercent}%</strong> chance of YES · {RARITY_HINTS[card.rarity]}
        </p>
        <span className="chance-track" aria-hidden="true">
          <span className="chance-fill" style={{ width: `${card.chanceYesPercent}%` }} />
        </span>
      </div>
      <div className="card-prices">
        <PriceTile side="yes" priceMicro={card.yesPriceMicro} />
        <PriceTile side="no" priceMicro={card.noPriceMicro} />
      </div>
      <p className="card-meta">
        Closes {DATE_FORMAT.format(new Date(card.closeTime))} · {card.category} · {PROVIDER_LABELS[card.provider] ?? card.provider}
      </p>
    </div>
  );
}
