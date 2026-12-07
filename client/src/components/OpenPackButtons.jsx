import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../auth/authContext.js";
import { DEFAULT_PACK_THEME } from "../config.js";
import { savePack } from "../packs/packStorage.js";
import { ErrorNotice } from "./ErrorNotice.jsx";
import { ThemePicker } from "./ThemePicker.jsx";

export function OpenPackButtons({ onOpeningChange }) {
  const { token, user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [opening, setOpening] = useState(null);
  const [theme, setTheme] = useState(DEFAULT_PACK_THEME);
  const [error, setError] = useState(null);

  async function open(kind) {
    setOpening(kind);
    onOpeningChange?.(kind);
    setError(null);
    try {
      const pack = await apiRequest("/v1/packs/open", { method: "POST", token, body: { kind, theme } });
      savePack({ pack, bets: {} });
      refreshUser();
      navigate(`/pack/${pack.id}`);
    } catch (failure) {
      setError(failure);
      setOpening(null);
      onOpeningChange?.(null);
    }
  }

  if (!user) {
    return (
      <div className="open-actions">
        <Link className="button button--big" to="/judge">
          Try a practice pack (no wallet)
        </Link>
      </div>
    );
  }

  const firstPack = !user.practiceDone;
  return (
    <>
      <ThemePicker value={theme} onChange={setTheme} disabled={Boolean(opening)} />
      <div className="open-actions">
        <button type="button" className="button button--big" disabled={Boolean(opening)} onClick={() => open("real")}>
          {opening === "real" ? "Opening…" : firstPack ? "Open your first pack (practice)" : `Open a pack · ${user.packsLeftToday} left today`}
        </button>
        {!firstPack && (
          <button type="button" className="button button--ghost button--big" disabled={Boolean(opening)} onClick={() => open("practice")}>
            {opening === "practice" ? "Opening…" : "Practice pack"}
          </button>
        )}
      </div>
      <ErrorNotice error={error} />
    </>
  );
}
