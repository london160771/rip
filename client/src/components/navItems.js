import { BookOpen, Gavel, Layers, Library, Trophy } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Packs", icon: Layers, end: true },
  { to: "/collection", label: "Collection", icon: Library },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { to: "/docs", label: "Docs", icon: BookOpen },
  { to: "/judge", label: "Judge Mode", icon: Gavel },
];

export const ICON_SIZE = 18;
export const ICON_STROKE = 1.5;
