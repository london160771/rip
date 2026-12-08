import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ModeBanner } from "../src/components/ModeBanner.jsx";

afterEach(cleanup);

describe("ModeBanner", () => {
  it.each([
    ["demo", "DEMO MODE"],
    ["real", "REAL · SOLANA MAINNET"],
    ["practice", "PRACTICE"],
  ])("shows %s mode as %s", (mode, label) => {
    render(<ModeBanner mode={mode} error={null} />);
    expect(screen.getByRole("status").textContent).toBe(label);
  });

  it("never claims a mode while the server is unknown", () => {
    render(<ModeBanner mode={null} error={null} />);
    expect(screen.getByRole("status").textContent).toBe("CHECKING CONNECTION…");
  });

  it("shows offline when the server can't be reached", () => {
    render(<ModeBanner mode={null} error={{ nextAction: "Try again." }} />);
    expect(screen.getByRole("status").textContent).toContain("SERVER OFFLINE");
  });

  it("says the server is waking instead of offline while it retries", () => {
    render(<ModeBanner mode={null} error={null} waking />);
    expect(screen.getByRole("status").textContent).toContain("WAKING THE SERVER");
  });
});
