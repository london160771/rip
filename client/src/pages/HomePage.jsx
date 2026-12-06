import { AccountStatus } from "../components/AccountStatus.jsx";
import { OpenPackButtons } from "../components/OpenPackButtons.jsx";
import { FLOW_STEPS } from "../config.js";

export function HomePage() {
  return (
    <main className="home">
      <section className="hero">
        <p className="hero-kicker">Free packs · real markets · your wallet</p>
        <h1>Open packs. Pull real prediction markets. Call YES or NO.</h1>
        <p className="hero-lede">
          Each pack picks five real yes/no questions for you. Rarity tells you the odds in plain words. You only pay
          when you bet, and every bet is signed in your own wallet.
        </p>
        <AccountStatus />
        <OpenPackButtons />
      </section>
      <ol className="flow" aria-label="How Rip works">
        {FLOW_STEPS.map((step, index) => (
          <li key={step} className="flow-step">
            <span className="flow-number">{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </main>
  );
}
