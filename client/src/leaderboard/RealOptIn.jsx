import { useState } from "react";
import { apiRequest } from "../api/apiClient.js";
import { useAuth } from "../auth/authContext.js";
import { ErrorNotice } from "../components/ErrorNotice.jsx";

export function RealOptIn({ onChanged }) {
  const { token, user, refreshUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  if (!user) return <p className="notice">Sign in to put your real results on this board.</p>;
  const shown = user.showOnLeaderboard;

  async function toggle() {
    setSaving(true);
    setError(null);
    try {
      await apiRequest("/v1/me/leaderboard", { method: "POST", token, body: { show: !shown } });
      refreshUser();
      onChanged();
    } catch (failure) {
      setError(failure);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="notice notice--action">
      <p>{shown ? "You're on the Real leaderboard." : "Your real results are private until you switch this on."}</p>
      <button type="button" className="button button--ghost button--small" role="switch" aria-checked={shown} disabled={saving} onClick={toggle}>
        {shown ? "Hide me" : "Show me on the leaderboard"}
      </button>
      <ErrorNotice error={error} />
    </div>
  );
}
