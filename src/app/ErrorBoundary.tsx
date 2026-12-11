import { Component, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { site } from "../content/site";
import Button from "../components/Button";

interface State {
  failed: boolean;
}

/** Route-level error boundary (D12): graceful recovery, no raw errors. */
export default class ErrorBoundary extends Component<{ children?: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    // Router mounts errorElement childless — that path must show the
    // fallback too (e.g. lazy-chunk load failures), not a blank page.
    if (!this.state.failed && this.props.children) return this.props.children;
    return (
      <main id="main" className="section">
        <div className="container">
          <p className="eyebrow">Something broke</p>
          <h1 style={{ fontSize: "var(--fs-h2)", marginBottom: "var(--space-5)" }}>
            This page hit a snag
          </h1>
          <p className="lead" style={{ marginBottom: "var(--space-8)" }}>
            Sorry about that — try reloading, head home, or email us and we'll sort it out.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)" }}>
            <Button onClick={() => window.location.reload()}>Reload page</Button>
            <Button to="/" variant="secondary" magnetic>
              Back home
            </Button>
            <Button href={`mailto:${site.contact.email}`} variant="secondary">
              Email us
            </Button>
            <Link to="/contact" className="btn btn-ghost">
              Contact page
            </Link>
          </div>
        </div>
      </main>
    );
  }
}
