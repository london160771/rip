import { Link } from "react-router-dom";

export function Brand({ onNavigate }) {
  return (
    <Link className="brand" to="/" onClick={onNavigate}>
      <span className="brand-mark" aria-hidden="true">
        <span className="brand-mark-tear" />
      </span>
      Rip
    </Link>
  );
}
