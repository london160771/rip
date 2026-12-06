import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="site-footer">
      <p>Rip never holds your money. Every real bet, cash-out and claim is signed by your own wallet.</p>
      <nav className="footer-links">
        <Link to="/docs">Docs</Link>
        <Link to="/judge">Judge Mode</Link>
        <Link to="/collection">Collection</Link>
        <a href="https://github.com/london160771/rip" target="_blank" rel="noreferrer">
          GitHub
        </a>
      </nav>
    </footer>
  );
}
