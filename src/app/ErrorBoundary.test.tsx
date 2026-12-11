import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import ErrorBoundary from "./ErrorBoundary";

describe("ErrorBoundary (review fix: router errorElement has no children)", () => {
  it("renders the fallback UI when mounted childless by the router", () => {
    render(
      <MemoryRouter>
        <ErrorBoundary />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: /hit a snag/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back home/i })).toBeInTheDocument();
  });

  it("renders children when none have failed", () => {
    render(
      <MemoryRouter>
        <ErrorBoundary>
          <p>All good</p>
        </ErrorBoundary>
      </MemoryRouter>,
    );
    expect(screen.getByText("All good")).toBeInTheDocument();
  });
});
