import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Link, NavLink } from "react-router-dom";
import { SignInButton } from "./SignInButton.jsx";

export function Header({ onOpenGuide }) {
  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <span className="brand-mark" aria-hidden="true" />
        Rip
      </Link>
      <div className="header-wallet">
        <SignInButton />
        <WalletMultiButton />
      </div>
      <nav className="header-links" aria-label="Main">
        <NavLink to="/collection">Collection</NavLink>
        <NavLink to="/leaderboard">Leaderboard</NavLink>
        <NavLink to="/docs">Docs</NavLink>
        <button type="button" className="button-link" onClick={onOpenGuide}>
          How it works
        </button>
      </nav>
    </header>
  );
}
