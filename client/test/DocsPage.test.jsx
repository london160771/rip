import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DocsPage } from "../src/docs/DocsPage.jsx";

afterEach(cleanup);

describe("Docs page (FR-DOCS-001)", () => {
  it("has every required section", () => {
    render(<DocsPage />);
    const headings = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(headings).toEqual(["How Rip works", "Rarity", "Practice vs real", "How cards settle", "Getting USDC and SOL", "Fees", "Risks", "FAQ"]);
  });
});
