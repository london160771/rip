import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { Link } from "react-router-dom";
import { SignInButton } from "./SignInButton.jsx";

export function Header({ onOpenGuide }) {
  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <span className="brand-mark" aria-hidden="true" />
        Rip
      </Link>
      <nav className="header-actions">
        <Link className="button-link" to="/collection">
          Collection
        </Link>
        <button type="button" className="button-link" onClick={onOpenGuide}>
          How it works
        </button>
        <SignInButton />
        <WalletMultiButton />
      </nav>
    </header>
  );
}
