import { RARITY_LABELS } from "../config.js";
import { priceInCents } from "../money.js";

const WIDTH = 1200;
const HEIGHT = 675;
const PADDING = 48;
const GAP = 20;
const CARD_TOP = 150;
const CARD_HEIGHT = 440;
const LINE_HEIGHT = 30;
const MAX_TITLE_LINES = 7;
const COLORS = {
  background: "#0e1116",
  surface: "#171b22",
  text: "#eef1f6",
  dim: "#9aa4b5",
  accent: "#ff5a36",
  common: "#8f9bb0",
  rare: "#3fa9f5",
  legendary: "#f5b83f",
};

function wrapLines(context, text, maxWidth) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, MAX_TITLE_LINES);
}

function drawCard(context, card, x, width) {
  const color = COLORS[card.rarity];
  context.fillStyle = COLORS.surface;
  context.beginPath();
  context.roundRect(x, CARD_TOP, width, CARD_HEIGHT, 16);
  context.fill();
  context.fillStyle = color;
  context.fillRect(x, CARD_TOP, width, 8);
  context.font = "800 22px sans-serif";
  context.fillText(RARITY_LABELS[card.rarity], x + 18, CARD_TOP + 48);
  context.fillStyle = COLORS.text;
  context.font = "700 22px sans-serif";
  wrapLines(context, card.title, width - 36).forEach((line, index) => {
    context.fillText(line, x + 18, CARD_TOP + 96 + index * LINE_HEIGHT);
  });
  context.fillStyle = COLORS.dim;
  context.font = "600 20px sans-serif";
  context.fillText(`YES ${priceInCents(card.yesPriceMicro)} · NO ${priceInCents(card.noPriceMicro)}`, x + 18, CARD_TOP + CARD_HEIGHT - 28);
}

export function drawPackImage(canvas, cards) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  context.fillStyle = COLORS.background;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = COLORS.accent;
  context.font = "800 44px sans-serif";
  context.fillText("Rip", PADDING, 82);
  context.fillStyle = COLORS.text;
  context.font = "600 26px sans-serif";
  context.fillText("Open packs. Pull real prediction markets. Call YES or NO.", PADDING + 100, 80);
  const cardWidth = (WIDTH - PADDING * 2 - GAP * (cards.length - 1)) / cards.length;
  cards.forEach((card, index) => drawCard(context, card, PADDING + index * (cardWidth + GAP), cardWidth));
  context.fillStyle = COLORS.dim;
  context.font = "500 18px sans-serif";
  context.fillText("Prices at the moment the pack was opened. Markets via Jupiter on Solana.", PADDING, HEIGHT - 30);
  return canvas;
}

export function downloadPackImage(cards) {
  const canvas = drawPackImage(document.createElement("canvas"), cards);
  const link = document.createElement("a");
  link.download = "rip-pack.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
