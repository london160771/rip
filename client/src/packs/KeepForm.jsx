import { useId, useState } from "react";
import { DEFAULT_BET_TEXT, MAX_BET_MICRO, MIN_BET_MICRO } from "../config.js";
import { formatUsd } from "../format.js";
import { payoutMicro, usdTextToMicro } from "../money.js";

function amountProblem(amountMicro) {
  if (amountMicro === null) return "Enter an amount like 5 or 12.50.";
  if (amountMicro < MIN_BET_MICRO) return "Minimum bet is $5.";
  if (amountMicro > MAX_BET_MICRO) return "Maximum bet is $50.";
  return null;
}

export function KeepForm({ card, busy, onKeep, onBurn, keepDisabledReason }) {
  const amountId = useId();
  const [side, setSide] = useState("yes");
  const [amountText, setAmountText] = useState(DEFAULT_BET_TEXT);
  const amountMicro = usdTextToMicro(amountText);
  const problem = amountProblem(amountMicro);
  const price = side === "yes" ? card.yesPriceMicro : card.noPriceMicro;

  return (
    <div className="keep-form">
      <div className="side-toggle" role="group" aria-label="Your call">
        {["yes", "no"].map((option) => (
          <button
            key={option}
            type="button"
            className={side === option ? `side side--${option} side--on` : `side side--${option}`}
            aria-pressed={side === option}
            onClick={() => setSide(option)}
          >
            {option.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="amount">
        <label htmlFor={amountId}>Amount (USD)</label>
        <span className="amount-field">
          <span className="amount-prefix" aria-hidden="true">
            $
          </span>
          <input
            id={amountId}
            inputMode="decimal"
            value={amountText}
            onChange={(event) => setAmountText(event.target.value)}
          />
        </span>
      </div>
      <p className={problem ? "keep-hint keep-hint--error" : "keep-hint"}>
        {problem ?? `If ${side.toUpperCase()} wins you get ${formatUsd(payoutMicro(amountMicro, price))}.`}
      </p>
      {keepDisabledReason && <p className="keep-hint">{keepDisabledReason}</p>}
      <div className="keep-actions">
        <button type="button" className="button button--ghost" disabled={busy} onClick={onBurn}>
          Burn
        </button>
        <button
          type="button"
          className="button"
          disabled={busy || Boolean(problem) || Boolean(keepDisabledReason)}
          onClick={() => onKeep({ side, amountMicro })}
        >
          Keep · {side.toUpperCase()}
        </button>
      </div>
    </div>
  );
}
