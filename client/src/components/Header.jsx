import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { SignInButton } from "./SignInButton.jsx";

export function Header({ onOpenGuide }) {
  return (
    <header className="site-header">
      <a className="brand" href="/">
        <span className="brand-mark" aria-hidden="true" />
        Rip
      </a>
      <nav className="header-actions">
        <button type="button" className="button-link" onClick={onOpenGuide}>
          How it works
        </button>
        <SignInButton />
        <WalletMultiButton />
      </nav>
    </header>
  );
}
