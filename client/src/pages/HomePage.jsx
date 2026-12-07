import { useState } from "react";
import { AccountStatus } from "../components/AccountStatus.jsx";
import { OpenPackButtons } from "../components/OpenPackButtons.jsx";
import { FLOW_STEPS } from "../config.js";
import { RarityLegend } from "../home/RarityLegend.jsx";
import { SealedPack } from "../home/SealedPack.jsx";

export function HomePage() {
  const [ripping, setRipping] = useState(false);
  return (
    <main className="home">
      <section className="hero">
        <div className="hero-copy">
          <p className="hero-kicker">Free packs · real markets · your wallet</p>
          <h1>Open packs. Pull real prediction markets. Call YES or NO.</h1>
          <p className="hero-lede">
            Each pack picks five real yes/no questions for you. Rarity tells you the odds in plain words. You only pay
            when you bet, and every bet is signed in your own wallet.
          </p>
          <AccountStatus />
          <OpenPackButtons onOpeningChange={(kind) => setRipping(Boolean(kind))} />
          <p className="free-note">Packs are always free. You only pay when you bet.</p>
        </div>
        <div className="hero-visual">
          <SealedPack ripping={ripping} />
        </div>
      </section>
      <section className="home-band" aria-labelledby="flow-title">
        <h2 id="flow-title" className="band-title">
          How a card plays
        </h2>
        <ol className="flow">
          {FLOW_STEPS.map((step, index) => (
            <li key={step} className="flow-step">
              <span className="flow-number">{String(index + 1).padStart(2, "0")}</span>
              {step}
            </li>
          ))}
        </ol>
      </section>
      <section className="home-band" aria-labelledby="rarity-title">
        <h2 id="rarity-title" className="band-title">
          Rarity is the price of YES
        </h2>
        <RarityLegend />
      </section>
    </main>
  );
}
