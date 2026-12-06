import { describe, expect, it } from "vitest";
import { bannerMode } from "../src/server/bannerMode.js";

describe("bannerMode (FR-UI-001)", () => {
  it("always says DEMO MODE when the server uses fixtures", () => {
    expect(bannerMode("demo", true)).toBe("demo");
    expect(bannerMode("demo", false)).toBe("demo");
  });

  it("says PRACTICE on practice screens in real mode, REAL otherwise", () => {
    expect(bannerMode("real", true)).toBe("practice");
    expect(bannerMode("real", false)).toBe("real");
  });

  it("claims nothing while the server is unknown", () => {
    expect(bannerMode(null, true)).toBeNull();
  });
});
