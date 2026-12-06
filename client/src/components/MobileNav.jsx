import { CircleHelp, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { Brand } from "./Brand.jsx";
import { ICON_SIZE, ICON_STROKE, NAV_ITEMS } from "./navItems.js";
import { SignInButton } from "./SignInButton.jsx";

export function MobileNav({ open, onClose, onOpenGuide }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.focus();
    document.body.classList.add("no-scroll");
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("no-scroll");
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div className={open ? "drawer drawer--open" : "drawer"} inert={!open}>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside id="mobile-nav" className="drawer-panel" aria-label="Menu" tabIndex={-1} ref={panelRef}>
        <div className="drawer-top">
          <Brand onNavigate={onClose} />
          <button type="button" className="icon-button" aria-label="Close menu" onClick={onClose}>
            <X size={ICON_SIZE} strokeWidth={ICON_STROKE} />
          </button>
        </div>
        <nav className="side-nav" aria-label="Main">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="side-nav-link" onClick={onClose}>
              <Icon size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
          <button
            type="button"
            className="side-nav-link"
            onClick={() => {
              onClose();
              onOpenGuide();
            }}
          >
            <CircleHelp size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
            How it works
          </button>
        </nav>
        <div className="drawer-bottom">
          <SignInButton />
          <p>Rip never holds your money. Every real bet is signed by your own wallet.</p>
        </div>
      </aside>
    </div>
  );
}
