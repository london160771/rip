export function presentPack(pack) {
  return { id: pack.id, kind: pack.kind, seed: pack.seed, cards: pack.cards, createdAt: pack.createdAt };
}
