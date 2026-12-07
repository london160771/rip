export function presentPack(pack) {
  return { id: pack.id, kind: pack.kind, theme: pack.theme, seed: pack.seed, cards: pack.cards, createdAt: pack.createdAt };
}
