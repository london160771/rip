export function bannerMode(serverMode, practiceView) {
  if (serverMode === "demo") return "demo";
  if (serverMode === "real" && practiceView) return "practice";
  return serverMode;
}
