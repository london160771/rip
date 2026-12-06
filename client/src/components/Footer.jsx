import { Link } from "react-router-dom";
import { Brand } from "./Brand.jsx";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-about">
          <Brand />
          <p>Rip never holds your money. Every real bet, cash-out and claim is signed by your own wallet.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/docs">Docs</Link>
          <Link to="/judge">Judge Mode</Link>
          <Link to="/collection">Collection</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <a href="https://github.com/london160771/rip" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
        <p className="footer-meta">Markets via Jupiter Prediction API · Solana mainnet</p>
      </div>
    </footer>
  );
}
