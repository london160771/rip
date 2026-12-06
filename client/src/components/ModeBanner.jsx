import { MODE_LABELS } from "../config.js";

export function ModeBanner({ mode, error }) {
  if (error) {
    return (
      <div className="mode-banner mode-banner--offline" role="status">
        SERVER OFFLINE · {error.nextAction}
      </div>
    );
  }
  if (!mode) {
    return (
      <div className="mode-banner mode-banner--checking" role="status">
        CHECKING CONNECTION…
      </div>
    );
  }
  return (
    <div className={`mode-banner mode-banner--${mode}`} role="status">
      {MODE_LABELS[mode]}
    </div>
  );
}
