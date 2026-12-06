import { useState } from "react";
import { apiRequest } from "../api/apiClient.js";
import { ErrorNotice } from "../components/ErrorNotice.jsx";
import { PackBoard } from "../packs/PackBoard.jsx";
import { PackHeader } from "../packs/PackHeader.jsx";

const JUDGE_STEPS = [
  "Open a practice pack. No wallet, no signup.",
  "Keep one card: pick YES or NO and see what it pays.",
  "Watch the demo video for a real mainnet bet with its explorer link.",
];

export function JudgePage() {
  const [view, setView] = useState(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState(null);

  async function openPack() {
    setOpening(true);
    setError(null);
    try {
      const { sessionId, pack } = await apiRequest("/v1/judge/pack", { method: "POST", body: {} });
      setView({ sessionId, pack, bets: {} });
    } catch (failure) {
      setError(failure);
    } finally {
      setOpening(false);
    }
  }

  const actions = view && {
    keep: (cardIndex, side, amountMicro) =>
      apiRequest("/v1/judge/bets", { method: "POST", body: { sessionId: view.sessionId, cardIndex, side, amountMicro } }),
    burn: async (cardIndex) => ({ ...view.pack.cards[cardIndex], state: "burned" }),
  };

  return (
    <main className="page">
      <PackHeader title="Judge Mode" lede="Real prices, practice money. No wallet, no signup." cards={view?.pack.cards}>
        <ol className="judge-steps">
          {JUDGE_STEPS.map((step, index) => (
            <li key={step}>
              <span className="flow-number">{String(index + 1).padStart(2, "0")}</span>
              {step}
            </li>
          ))}
        </ol>
        <button type="button" className="button button--big" onClick={openPack} disabled={opening}>
          {opening ? "Opening…" : view ? "Open another practice pack" : "Open practice pack"}
        </button>
      </PackHeader>
      <ErrorNotice error={error} />
      {view && <PackBoard key={view.sessionId} view={view} onChange={setView} practice keepDisabledReason={null} actions={actions} />}
    </main>
  );
}
