import { EXPLORER_TX_URL } from "../config.js";

export function ExplorerLink({ signature, children = "View on explorer" }) {
  return (
    <a className="explorer-link" href={`${EXPLORER_TX_URL}${signature}`} target="_blank" rel="noreferrer">
      {children} ↗
    </a>
  );
}
