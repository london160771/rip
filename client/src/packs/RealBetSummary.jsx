import { ExplorerLink } from "../components/ExplorerLink.jsx";
import { formatUsd } from "../format.js";

const STATUS_TEXT = {
  filled: "Bet placed ✓",
  failed: "Order failed. Your USDC stays in your wallet.",
  unknown: "Still processing — check Collection.",
};

export function RealBetSummary({ bet }) {
  return (
    <div className="kept">
      <p>
        <strong>{STATUS_TEXT[bet.status]}</strong> · {bet.side.toUpperCase()} {formatUsd(bet.amountMicro)}
      </p>
      <ExplorerLink signature={bet.txSignature} />
    </div>
  );
}
