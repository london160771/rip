import { Link } from "react-router-dom";

const HELP_LINKS = {
  insufficient_usdc: { to: "/docs#usdc", label: "How to get USDC" },
  region_blocked: { to: "/docs#risks", label: "Why?" },
};

export function ErrorNotice({ error }) {
  if (!error) return null;
  const help = HELP_LINKS[error.code];
  return (
    <p className="notice notice--error" role="alert">
      {error.message} {error.nextAction}
      {help && (
        <>
          {" "}
          <Link to={help.to}>{help.label}</Link>
        </>
      )}
    </p>
  );
}
