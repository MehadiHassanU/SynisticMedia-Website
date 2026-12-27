import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Pin env off: a developer's real .env.local must not leak into unit tests
// (a configured endpoint + no Turnstile key correctly blocks submit).
beforeEach(() => {
  vi.stubEnv("VITE_SUPABASE_URL", "");
  vi.stubEnv("VITE_LEAD_ENDPOINT", "");
  vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});
import { submitLead } from "../lib/lead";
import ContactForm from "./ContactForm";

vi.mock("../lib/lead", () => ({
  submitLead: vi.fn(async () => ({ ok: true, id: "test-1" })),
}));

const widgetCounter = vi.hoisted(() => ({ count: 0 }));
vi.mock("../components/Turnstile", async () => {
  const { useEffect } = await import("react");
  return {
    default: function MockTurnstile({ onToken }: { onToken: (t: string | null) => void }) {
      useEffect(() => {
        widgetCounter.count += 1;
        onToken(`tok-${widgetCounter.count}`);
      }, [onToken]);
      return <div data-testid="turnstile-mock" />;
    },
  };
});

async function fillToFinalStep(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/full name/i), "Jane Doe");
  await user.type(screen.getByLabelText(/email address/i), "Jane@Example.com");
  await user.click(screen.getByRole("button", { name: /continue/i }));
  await user.type(screen.getByLabelText(/daycare \/ preschool name/i), "Little Stars Academy");
  await user.click(screen.getByRole("button", { name: "Fill open seats" }));
  await user.click(screen.getByRole("button", { name: /continue/i }));
}

const renderForm = () =>
  render(
    <MemoryRouter>
      <ContactForm />
    </MemoryRouter>,
  );

describe("ContactForm review fixes", () => {
  it("remounts Turnstile after a failed submit so retry uses a fresh token", async () => {
    const user = userEvent.setup();
    widgetCounter.count = 0;
    const mock = vi.mocked(submitLead);
    mock.mockReset();
    mock
      .mockResolvedValueOnce({
        ok: false,
        code: "server",
        message: "Something went wrong on our side.",
      })
      .mockResolvedValueOnce({ ok: true, id: "t2" });
    renderForm();
    await fillToFinalStep(user);
    await user.click(screen.getByRole("button", { name: /submit request/i }));
    expect(await screen.findByText(/something went wrong/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /submit request/i }));
    expect(await screen.findByText(/request received/i)).toBeInTheDocument();
    expect(mock).toHaveBeenCalledTimes(2);
    expect(mock.mock.calls[0][0].turnstileToken).toBe("tok-1");
    expect(mock.mock.calls[1][0].turnstileToken).toBe("tok-2");
  });

  it("blocks submit with a config message when an endpoint is set but Turnstile is not", async () => {
    const user = userEvent.setup();
    vi.stubEnv("VITE_LEAD_ENDPOINT", "https://api.example.test/leads");
    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "");
    const mock = vi.mocked(submitLead);
    mock.mockClear();
    try {
      renderForm();
      await fillToFinalStep(user);
      await user.click(screen.getByRole("button", { name: /submit request/i }));
      expect(await screen.findByText(/security check/i)).toBeInTheDocument();
      expect(mock).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("ContactForm 3-step flow", () => {
  it("blocks step 1 with linked field errors when empty", async () => {
    const user = userEvent.setup();
    renderForm();
    await user.click(screen.getByRole("button", { name: /continue/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/step 1 of 3/i);
    const nameInput = screen.getByLabelText(/full name/i);
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveAttribute("aria-describedby", "name-error");
  });

  it("completes all steps and submits a normalized payload once", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText(/full name/i), "Jane Doe");
    await user.type(screen.getByLabelText(/email address/i), "Jane@Example.com");
    await user.click(screen.getByRole("button", { name: /continue/i }));

    expect(screen.getByLabelText(/daycare \/ preschool name/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /continue/i }));
    // Goal required before continuing
    expect(screen.getByText(/pick the closest goal/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/daycare \/ preschool name/i), "Little Stars Academy");
    await user.click(screen.getByRole("button", { name: "Fill open seats" }));
    await user.click(screen.getByRole("button", { name: /continue/i }));

    await user.type(
      screen.getByLabelText(/anything we should know/i),
      "We have 6 empty toddler spots.",
    );
    await user.click(screen.getByRole("button", { name: /submit request/i }));

    expect(await screen.findByText(/request received/i)).toBeInTheDocument();
    expect(submitLead).toHaveBeenCalledTimes(1);
    expect(submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Jane Doe",
        email: "jane@example.com",
        daycareName: "Little Stars Academy",
        website: "",
        step: "goal",
      }),
    );
    expect(vi.mocked(submitLead).mock.calls[0][0].message).toContain("Goal: Fill open seats");
  });
});
