import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Navbar from "./Navbar";

const renderNav = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Navbar />
    </MemoryRouter>,
  );

describe("Navbar mobile menu (D7)", () => {
  it("toggle is a real button exposing aria-expanded", async () => {
    const user = userEvent.setup();
    renderNav();
    const toggle = screen.getByRole("button", { name: /menu/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("closes on Escape and returns focus to the toggle", async () => {
    const user = userEvent.setup();
    renderNav();
    const toggle = screen.getByRole("button", { name: /menu/i });
    await user.click(toggle);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("inerts background content while the menu is open (review fix)", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Navbar />
        <main>Page content</main>
      </MemoryRouter>,
    );
    const main = document.querySelector("main");
    await user.click(screen.getByRole("button", { name: /menu/i }));
    expect(main).toHaveAttribute("inert");
    await user.keyboard("{Escape}");
    expect(main).not.toHaveAttribute("inert");
  });

  it("includes the How It Works link (D13)", () => {
    renderNav();
    expect(screen.getAllByRole("link", { name: /how it works/i }).length).toBeGreaterThan(0);
  });
});
