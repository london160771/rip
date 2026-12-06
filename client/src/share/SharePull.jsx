import { Download, Share2 } from "lucide-react";
import { ICON_SIZE, ICON_STROKE } from "../components/navItems.js";
import { downloadPackImage } from "./packImage.js";
import { xShareUrl } from "./shareText.js";

export function SharePull({ cards }) {
  const siteUrl = `${window.location.origin}/judge`;
  return (
    <div className="share">
      <button type="button" className="button button--ghost button--small" onClick={() => downloadPackImage(cards)}>
        <Download size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
        Download image
      </button>
      <a className="button button--ghost button--small" href={xShareUrl(cards, siteUrl)} target="_blank" rel="noreferrer">
        <Share2 size={ICON_SIZE} strokeWidth={ICON_STROKE} aria-hidden="true" />
        Share on X
      </a>
    </div>
  );
}
