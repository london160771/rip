import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { CircleHelp, Menu } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Brand } from "./Brand.jsx";
import { MobileNav } from "./MobileNav.jsx";
import { ICON_SIZE, ICON_STROKE, NAV_ITEMS } from "./navItems.js";
import { SignInButton } from "./SignInButton.jsx";

export function Header({ onOpenGuide }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <button
            type="button"
            className="icon-button menu-button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={ICON_SIZE} strokeWidth={ICON_STROKE} />
          </button>
          <Brand />
          <nav className="top-nav" aria-label="Main">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className="top-nav-link">
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <button type="button" className="quiet-button guide-button" onClick={onOpenGuide}>
              <CircleHelp size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              How it works
            </button>
            <SignInButton />
            <WalletMultiButton />
          </div>
        </div>
      </header>
      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} onOpenGuide={onOpenGuide} />
    </>
  );
}
