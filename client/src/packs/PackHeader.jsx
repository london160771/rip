import { RARITY_LABELS } from "../config.js";
import { rarityCounts } from "../share/shareText.js";
import { SharePull } from "../share/SharePull.jsx";

export function PackHeader({ title, lede, cards, children }) {
  return (
    <div className="pack-header">
      <div className="pack-header-copy">
        <h1>{title}</h1>
        <p className="page-lede">{lede}</p>
        {cards && (
          <ul className="pull-summary" aria-label="This pack">
            {rarityCounts(cards).map(({ rarity, count }) => (
              <li key={rarity} className={`pull-chip pull-chip--${rarity}`}>
                <span className="rarity-gem" aria-hidden="true" />
                {count} {RARITY_LABELS[rarity]}
              </li>
            ))}
          </ul>
        )}
        {children}
      </div>
      {cards && <SharePull cards={cards} />}
    </div>
  );
}
