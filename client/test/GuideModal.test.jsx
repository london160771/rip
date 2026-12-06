import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GuideModal } from "../src/guide/GuideModal.jsx";
import { useGuide } from "../src/guide/useGuide.js";

afterEach(cleanup);
beforeEach(() => localStorage.clear());

describe("GuideModal (FR-GUIDE-001)", () => {
  it("walks 4 screens with Skip on every screen", () => {
    const onClose = vi.fn();
    render(<GuideModal onClose={onClose} />);
    const titles = [];
    for (let step = 0; step < 4; step += 1) {
      expect(screen.getByRole("button", { name: "Skip" })).toBeTruthy();
      titles.push(screen.getByRole("heading").textContent);
      fireEvent.click(screen.getByRole("button", { name: step === 3 ? "Start" : "Next" }));
    }
    expect(titles).toEqual(["What's a prediction market?", "Rarity tells you the odds", "Keep or burn", "Cash out or claim"]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on Skip and on Escape", () => {
    const onClose = vi.fn();
    render(<GuideModal onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("useGuide", () => {
  it("opens on the first visit only and remembers the choice in this browser", () => {
    const onDone = vi.fn();
    const first = renderHook(() => useGuide({ userGuideDone: false, onDone }));
    expect(first.result.current.isOpen).toBe(true);
    act(() => first.result.current.close());
    expect(first.result.current.isOpen).toBe(false);
    expect(onDone).toHaveBeenCalledTimes(1);
    const second = renderHook(() => useGuide({ userGuideDone: false, onDone }));
    expect(second.result.current.isOpen).toBe(false);
  });

  it("stays closed when the signed-in user already finished it", () => {
    const { result } = renderHook(() => useGuide({ userGuideDone: true, onDone: vi.fn() }));
    expect(result.current.isOpen).toBe(false);
  });

  it("reopens from the How it works link", () => {
    const { result } = renderHook(() => useGuide({ userGuideDone: true, onDone: vi.fn() }));
    act(() => result.current.open());
    expect(result.current.isOpen).toBe(true);
  });
});
