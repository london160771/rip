import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../auth/authContext.js";
import { useServerModeContext } from "../server/serverModeContext.js";
import { useRealBet } from "../wallet/useRealBet.js";
import { PackBoard } from "./PackBoard.jsx";
import { PackHeader } from "./PackHeader.jsx";
import { loadPack, savePack } from "./packStorage.js";

function realKeepReason(mode) {
  if (mode === "real") return null;
  if (mode === "demo") return "Real bets are off in DEMO MODE.";
  return "Connecting to the Rip server. Reload the page if this stays.";
}

export function PackPage() {
  const { id } = useParams();
  const { token, refreshUser } = useAuth();
  const { mode } = useServerModeContext();
  const [view, setView] = useState(() => loadPack(id));
  const placeRealBet = useRealBet(token);

  if (!view) {
    return (
      <main className="page">
        <h1>Pack not found</h1>
        <p className="notice">This pack is no longer on this screen. Open a new one from the home page.</p>
        <Link className="button" to="/">
          Home
        </Link>
      </main>
    );
  }

  const practice = view.pack.kind !== "real";

  function update(next) {
    savePack(next);
    setView(next);
    refreshUser();
  }

  const actions = {
    keep: (cardIndex, side, amountMicro, onProgress) =>
      practice
        ? apiRequest("/v1/practice/bets", { method: "POST", token, body: { packId: view.pack.id, cardIndex, side, amountMicro } })
        : placeRealBet({ packId: view.pack.id, cardIndex, side, amountMicro, onProgress }),
    burn: (cardIndex) => apiRequest(`/v1/packs/${view.pack.id}/cards/${cardIndex}/burn`, { method: "POST", token }),
    cashOut: (bet) => apiRequest(`/v1/practice/bets/${bet.id}/cashout`, { method: "POST", token }),
  };

  return (
    <main className="page">
      <PackHeader
        title={practice ? "Practice pack" : "Your pack"}
        lede={
          practice
            ? "Fake money, real prices. Keep a card by calling YES or NO, or burn it."
            : "Real markets. Keep a card to bet real USDC from your wallet, or burn it."
        }
        cards={view.pack.cards}
      />
      <PackBoard
        view={view}
        onChange={update}
        practice={practice}
        keepDisabledReason={practice ? null : realKeepReason(mode)}
        actions={actions}
      />
    </main>
  );
}
