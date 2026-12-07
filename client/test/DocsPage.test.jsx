import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DocsPage } from "../src/docs/DocsPage.jsx";

afterEach(cleanup);

describe("Docs page (FR-DOCS-001)", () => {
  it("has every required section", () => {
    render(<DocsPage />);
    const headings = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(headings).toEqual(["Your first five minutes", "How Rip works", "Rarity", "Practice vs real", "How cards settle", "Getting USDC and SOL", "Fees", "Risks", "FAQ"]);
  });

  it("opens with a numbered first-five-minutes guide", () => {
    render(<DocsPage />);
    const steps = document.querySelectorAll(".docs-steps li");
    expect(steps).toHaveLength(7);
    expect(steps[0].textContent).toContain("guide");
  });
});
