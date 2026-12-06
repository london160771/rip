import { downloadPackImage } from "./packImage.js";
import { xShareUrl } from "./shareText.js";

export function SharePull({ cards }) {
  const siteUrl = `${window.location.origin}/judge`;
  return (
    <div className="share">
      <button type="button" className="button button--ghost" onClick={() => downloadPackImage(cards)}>
        Download image
      </button>
      <a className="button button--ghost" href={xShareUrl(cards, siteUrl)} target="_blank" rel="noreferrer">
        Share on X
      </a>
    </div>
  );
}
