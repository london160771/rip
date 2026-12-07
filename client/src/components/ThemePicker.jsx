import { PACK_THEMES } from "../config.js";

export function ThemePicker({ value, onChange, disabled }) {
  return (
    <div className="theme-picker" role="radiogroup" aria-label="Pack type">
      {PACK_THEMES.map((theme) => (
        <button
          key={theme.id}
          type="button"
          role="radio"
          aria-checked={value === theme.id}
          className={value === theme.id ? "theme-option theme-option--on" : "theme-option"}
          disabled={disabled}
          onClick={() => onChange(theme.id)}
        >
          {theme.label}
        </button>
      ))}
    </div>
  );
}
