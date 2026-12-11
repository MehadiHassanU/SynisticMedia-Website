import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Check } from "lucide-react";
import { site } from "../content/site";
import { track } from "../lib/analytics";
import { env } from "../lib/env";
import { submitLead } from "../lib/lead";
import { leadSchema } from "../lib/validation";
import Button from "../components/Button";
import { Field, Input, Textarea } from "../components/Fields";
import Turnstile from "../components/Turnstile";
import "./ContactForm.css";

const STEP_LABELS = ["You", "Your center", "Your goal"] as const;
const GOALS = ["Fill open seats", "More booked tours", "Build a waitlist", "Not sure yet"] as const;

type Values = {
  name: string;
  email: string;
  phone: string;
  daycareName: string;
  message: string;
  website: string;
};

const EMPTY: Values = { name: "", email: "", phone: "", daycareName: "", message: "", website: "" };

type Errors = Partial<Record<keyof Values | "goal" | "form", string>>;

/** 3-step lead form (You → Center → Goal) with Turnstile + honeypot. */
export default function ContactForm() {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>(EMPTY);
  const [goal, setGoal] = useState<string>("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [formError, setFormError] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [widgetKey, setWidgetKey] = useState(0);
  const [formKey, setFormKey] = useState(0);
  // A real endpoint always requires a verifiable token; without a site key
  // every submit would fail server-side forever (fail-closed trap).
  const turnstileMisconfigured = !env.turnstileSiteKey() && !!env.leadEndpoint();
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const set = (key: keyof Values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const validateStep = (s: number): boolean => {
    const next: Errors = {};
    if (s === 0) {
      const r = leadSchema.pick({ name: true, email: true, phone: true }).safeParse(values);
      if (!r.success) Object.assign(next, r.error.flatten().fieldErrors);
    }
    if (s === 1) {
      if (values.daycareName.trim().length < 2)
        next.daycareName = "Please enter your center's name";
      if (!goal) next.goal = "Pick the closest goal — you can refine it on the call";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setErrors({});
      setStep((s) => Math.min(s + 1, 2));
      track("lead_step", { step: STEP_LABELS[step + 1] ?? "done" });
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;
    const parsed = leadSchema.safeParse({
      name: values.name,
      email: values.email,
      phone: values.phone,
      daycareName: values.daycareName,
      message: [goal ? `Goal: ${goal}.` : "", values.message].filter(Boolean).join(" "),
      step: "goal",
      website: values.website,
      formStartedAt: startedAt.current,
      turnstileToken: token ?? "",
    });
    if (!parsed.success) {
      const fe = parsed.error.flatten().fieldErrors as Errors;
      setErrors(fe);
      setFormError("Please review the highlighted fields and try again.");
      const firstBad = Object.keys(fe)[0];
      if (firstBad === "name" || firstBad === "email" || firstBad === "phone") setStep(0);
      else if (firstBad === "daycareName") setStep(1);
      return;
    }
    if (turnstileMisconfigured) {
      setFormError(
        `Our form's security check isn't configured yet — please email ${site.contact.email} instead.`,
      );
      return;
    }
    if (token === null) {
      setFormError("Please complete the security check before submitting.");
      return;
    }
    setStatus("submitting");
    setFormError("");
    track("lead_submit");
    const res = await submitLead(parsed.data);
    // Tokens are single-use and consumed server-side even on failure —
    // always remount the widget so a retry gets a fresh token.
    setWidgetKey((k) => k + 1);
    setToken(null);
    if (res.ok) {
      setStatus("success");
      track("lead_success", { id: res.id });
    } else {
      setStatus("error");
      setFormError(res.message);
      track("lead_error", { code: res.code });
      if (import.meta.env.DEV) console.error("[lead]", res.code);
    }
  };

  const reset = () => {
    setValues(EMPTY);
    setGoal("");
    setErrors({});
    setStep(0);
    setStatus("idle");
    setFormError("");
    setToken(null);
    startedAt.current = Date.now();
    setFormKey((k) => k + 1);
  };

  if (status === "success") {
    return (
      <div className="success-panel" role="status">
        <svg className="success-check" viewBox="0 0 100 100" fill="none" aria-hidden="true">
          <circle cx="50" cy="50" r="46" stroke="var(--blue)" strokeWidth="3" />
          <path
            d="M32 52 L45 65 L70 38"
            stroke="var(--blue)"
            strokeWidth="5"
            strokeLinecap="square"
          />
        </svg>
        <h2>Request received</h2>
        <p>Thank you — we will reply within one business day to schedule your strategy call.</p>
        <Button variant="secondary" onClick={reset}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form key={formKey} className="lead-form" onSubmit={onSubmit} noValidate>
      <div className="contact-form-head">
        <p className="eyebrow">
          Step {step + 1} of 3 — {STEP_LABELS[step]}
        </p>
        <h2>Book a strategy call</h2>
        <p style={{ color: "var(--muted-strong)" }}>
          Takes about 60 seconds. We reply within one business day.
        </p>
      </div>

      <div className="form-steps" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`form-step-bar${i < step ? " is-done" : i === step ? " is-active" : ""}`}
          />
        ))}
      </div>
      <span className="sr-only" role="status">
        Step {step + 1} of 3: {STEP_LABELS[step]}
      </span>

      {(formError || errors.form) && (
        <div className="form-alert" role="alert">
          <AlertCircle size={20} aria-hidden="true" style={{ flex: "none", marginTop: 2 }} />
          <span>{formError || errors.form}</span>
        </div>
      )}

      {/* Honeypot — off-screen, aria-hidden, real bots fill it */}
      <div className="honeypot" aria-hidden="true">
        <label>
          Leave this field empty
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={set("website")}
          />
        </label>
      </div>

      {step === 0 && (
        <div>
          <Field id="name" label="Full name" required error={errors.name}>
            <Input
              id="name"
              value={values.name}
              onChange={set("name")}
              placeholder="Jane Doe"
              autoComplete="name"
              required
              maxLength={80}
              error={errors.name}
            />
          </Field>
          <Field id="email" label="Email address" required error={errors.email}>
            <Input
              id="email"
              type="email"
              value={values.email}
              onChange={set("email")}
              placeholder="jane@example.com"
              autoComplete="email"
              required
              maxLength={254}
              error={errors.email}
            />
          </Field>
          <Field
            id="phone"
            label="Phone (optional)"
            hint="Only if you'd like a call back instead of email."
            error={errors.phone}
          >
            <Input
              id="phone"
              type="tel"
              value={values.phone}
              onChange={set("phone")}
              placeholder="+1 (___) ___-____"
              autoComplete="tel"
              maxLength={20}
              hasHint
              error={errors.phone}
            />
          </Field>
        </div>
      )}

      {step === 1 && (
        <div>
          <Field
            id="daycareName"
            label="Daycare / preschool name"
            required
            error={errors.daycareName}
          >
            <Input
              id="daycareName"
              value={values.daycareName}
              onChange={set("daycareName")}
              placeholder="Little Stars Academy"
              autoComplete="organization"
              required
              maxLength={120}
              error={errors.daycareName}
            />
          </Field>
          <Field id="goal" label="What are we solving?" required error={errors.goal}>
            <div className="chip-row" id="goal" role="group" aria-label="Primary enrollment goal">
              {GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className="chip"
                  aria-pressed={goal === g}
                  onClick={() => {
                    setGoal(g);
                    setErrors((er) => ({ ...er, goal: undefined }));
                  }}
                >
                  {g}
                </button>
              ))}
            </div>
          </Field>
        </div>
      )}

      {step === 2 && (
        <div>
          <Field
            id="message"
            label="Anything we should know?"
            hint={`${values.message.length} / 2000 — current challenges, empty classrooms, goals.`}
            error={errors.message}
          >
            <Textarea
              id="message"
              value={values.message}
              onChange={set("message")}
              placeholder="Tell us about your enrollment needs…"
              maxLength={2000}
              hasHint
              error={errors.message}
            />
          </Field>
          <Turnstile key={widgetKey} onToken={setToken} />
          <p className="field-hint">
            Prefer to talk now? Email{" "}
            <a
              href={`mailto:${site.contact.email}`}
              style={{ color: "var(--blue)", textDecoration: "underline" }}
            >
              {site.contact.email}
            </a>{" "}
            or call {site.contact.phoneDisplay}.
          </p>
        </div>
      )}

      <div className="form-actions">
        {step > 0 && (
          <Button
            type="button"
            variant="ghost"
            className="form-back"
            onClick={() => setStep((s) => s - 1)}
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back
          </Button>
        )}
        {step < 2 ? (
          <Button type="button" onClick={nextStep} magnetic>
            Continue <ArrowRight size={16} aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" className="btn-lg" disabled={status === "submitting"} magnetic>
            {status === "submitting" ? (
              "Sending…"
            ) : (
              <>
                Submit request <Check size={17} aria-hidden="true" />
              </>
            )}
          </Button>
        )}
      </div>
    </form>
  );
}
