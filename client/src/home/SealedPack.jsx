const FAN = ["legendary", "rare", "common"];

export function SealedPack({ ripping }) {
  return (
    <div className={ripping ? "sealed-pack sealed-pack--ripping" : "sealed-pack"} aria-hidden="true">
      <div className="pack-fan">
        {FAN.map((rarity) => (
          <span key={rarity} className={`fan-card fan-card--${rarity}`} />
        ))}
      </div>
      <div className="pack-top">
        <span className="pack-crimp" />
        <span className="pack-tear-label">Tear here</span>
      </div>
      <div className="pack-body">
        <span className="pack-stripe" />
        <span className="pack-wordmark">Rip</span>
        <span className="pack-count">
          5<small>cards</small>
        </span>
        <span className="pack-promise">At least one Rare or Legendary</span>
        <span className="pack-pips">
          {FAN.map((rarity) => (
            <span key={rarity} className={`pip pip--${rarity}`} />
          ))}
        </span>
        <span className="pack-crimp pack-crimp--bottom" />
      </div>
    </div>
  );
}
