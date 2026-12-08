import { MODE_LABELS } from "../config.js";

function Banner({ tone, children }) {
  return (
    <div className={`mode-banner mode-banner--${tone}`} role="status">
      <span className="mode-dot" aria-hidden="true" />
      {children}
    </div>
  );
}

export function ModeBanner({ mode, error }) {
  if (error) return <Banner tone="offline">SERVER OFFLINE · {error.nextAction}</Banner>;
  if (!mode) return <Banner tone="checking">CHECKING CONNECTION…</Banner>;
  return <Banner tone={mode}>{MODE_LABELS[mode]}</Banner>;
}
