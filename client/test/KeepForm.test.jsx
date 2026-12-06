import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KeepForm } from "../src/packs/KeepForm.jsx";

afterEach(cleanup);

const card = { yesPriceMicro: 230_000, noPriceMicro: 780_000 };

describe("KeepForm", () => {
  it("shows the payout for the chosen side and amount", () => {
    render(<KeepForm card={card} busy={false} onKeep={vi.fn()} onBurn={vi.fn()} keepDisabledReason={null} />);
    expect(screen.getByText("If YES wins you get $21.73.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "NO" }));
    expect(screen.getByText("If NO wins you get $6.41.")).toBeTruthy();
  });

  it("blocks amounts under $5 and over $50", () => {
    render(<KeepForm card={card} busy={false} onKeep={vi.fn()} onBurn={vi.fn()} keepDisabledReason={null} />);
    const input = screen.getByLabelText("Amount (USD)");
    fireEvent.change(input, { target: { value: "4.99" } });
    expect(screen.getByText("Minimum bet is $5.")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Keep/ }).disabled).toBe(true);
    fireEvent.change(input, { target: { value: "50.01" } });
    expect(screen.getByText("Maximum bet is $50.")).toBeTruthy();
  });

  it("sends side and amount in micro-units", () => {
    const onKeep = vi.fn();
    render(<KeepForm card={card} busy={false} onKeep={onKeep} onBurn={vi.fn()} keepDisabledReason={null} />);
    fireEvent.change(screen.getByLabelText("Amount (USD)"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: /Keep/ }));
    expect(onKeep).toHaveBeenCalledWith({ side: "yes", amountMicro: 10_000_000 });
  });

  it("explains why keeping is disabled", () => {
    render(<KeepForm card={card} busy={false} onKeep={vi.fn()} onBurn={vi.fn()} keepDisabledReason="Real bets are off in DEMO MODE." />);
    expect(screen.getByText("Real bets are off in DEMO MODE.")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Keep/ }).disabled).toBe(true);
  });
});
