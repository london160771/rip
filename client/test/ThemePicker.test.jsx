import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemePicker } from "../src/components/ThemePicker.jsx";
import { LeaderboardTable } from "../src/leaderboard/LeaderboardTable.jsx";

afterEach(cleanup);

describe("ThemePicker (FR-PACK-007)", () => {
  it("offers four themes and reports the pick", () => {
    const onChange = vi.fn();
    render(<ThemePicker value="mixed" onChange={onChange} disabled={false} />);
    expect(screen.getAllByRole("radio").map((radio) => radio.textContent)).toEqual(["Mixed", "Sports", "Crypto", "Politics"]);
    expect(screen.getByRole("radio", { name: "Mixed" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("radio", { name: "Sports" }));
    expect(onChange).toHaveBeenCalledWith("sports");
  });
});

describe("LeaderboardTable (FR-LB-002)", () => {
  it("shows rank, short wallet, settled count and signed profit", () => {
    const wallet = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
    render(<LeaderboardTable entries={[{ rank: 1, wallet, settledBets: 1, profitMicro: -310_000 }]} myWallet={wallet} />);
    expect(screen.getByText("7xKX…gAsU")).toBeTruthy();
    expect(screen.getByText("1 card")).toBeTruthy();
    expect(screen.getByText("−$0.31").className).toContain("profit--down");
  });
});
