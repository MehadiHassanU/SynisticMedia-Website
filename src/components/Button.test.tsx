import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Button from "./Button";

describe("Button polymorphism (D6)", () => {
  it("renders a single anchor (no nested button) when `to` is given", () => {
    render(
      <MemoryRouter>
        <Button to="/contact">Book a call</Button>
      </MemoryRouter>,
    );
    const el = screen.getByRole("link", { name: "Book a call" });
    expect(el.tagName).toBe("A");
    expect(el.querySelector("button")).toBeNull();
    expect(el).toHaveAttribute("href", "/contact");
  });

  it("renders a button with type=button by default", () => {
    render(<Button>Plain</Button>);
    expect(screen.getByRole("button", { name: "Plain" })).toHaveAttribute("type", "button");
  });

  it("forwards onClick and aria-label on the `to` variant (review fix)", async () => {
    const onClick = vi.fn();
    render(
      <MemoryRouter>
        <Button to="/contact" onClick={onClick} aria-label="Book now">
          Book
        </Button>
      </MemoryRouter>,
    );
    const el = screen.getByRole("link", { name: "Book now" });
    await userEvent.setup().click(el);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("adds rel=noopener noreferrer for external hrefs", () => {
    render(<Button href="https://calendly.example/x">External</Button>);
    const el = screen.getByRole("link", { name: "External" });
    expect(el.getAttribute("rel")).toContain("noopener");
    expect(el.getAttribute("rel")).toContain("noreferrer");
  });
});
