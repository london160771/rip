import { RARITIES, RARITY_HINTS, RARITY_LABELS, RARITY_PRICE_RANGES } from "../config.js";

export function RarityLegend() {
  return (
    <ul className="rarity-legend" aria-label="Rarity">
      {RARITIES.map((rarity) => (
        <li key={rarity} className={`legend-item legend-item--${rarity}`}>
          <span className="legend-gem" aria-hidden="true" />
          <span className="legend-name">{RARITY_LABELS[rarity]}</span>
          <span className="legend-range">{RARITY_PRICE_RANGES[rarity]}</span>
          <span className="legend-hint">{RARITY_HINTS[rarity]}</span>
        </li>
      ))}
    </ul>
  );
}
