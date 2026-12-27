import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Reveal } from "./Motion";

type IOCallback = (entries: Array<{ isIntersecting: boolean }>, observer: unknown) => void;

class CapturingIO {
  static lastCallback: IOCallback | null = null;
  static lastOptions: { rootMargin?: string } | null = null;
  constructor(cb: IOCallback, options: { rootMargin?: string }) {
    CapturingIO.lastCallback = cb;
    CapturingIO.lastOptions = options;
  }
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

describe("Reveal pre-trigger margin", () => {
  beforeEach(() => {
    CapturingIO.lastCallback = null;
    CapturingIO.lastOptions = null;
    // setup.ts defines IO as non-configurable; redefine with configurable:true.
    Object.defineProperty(window, "IntersectionObserver", {
      writable: true,
      configurable: true,
      value: CapturingIO,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("observes with a positive bottom margin so content triggers before entering the viewport", () => {
    render(<Reveal>hello</Reveal>);
    expect(screen.getByText("hello")).toBeInTheDocument();
    expect(CapturingIO.lastOptions?.rootMargin).toBe("0px 0px 12% 0px");
  });

  it("adds is-in when the observer reports intersection", () => {
    render(<Reveal>hello</Reveal>);
    const el = screen.getByText("hello");
    expect(el).not.toHaveClass("is-in");
    act(() => {
      CapturingIO.lastCallback?.([{ isIntersecting: true }], null);
    });
    expect(el).toHaveClass("is-in");
  });
});
