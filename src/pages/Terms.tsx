import { site } from "../content/site";
import Seo from "../components/Seo";
import { Reveal } from "../components/Motion";
import "./Legal.css";

export default function Terms() {
  return (
    <>
      <Seo meta={site.pageMeta.terms} />
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Legal</p>
            <h1>Terms of Service</h1>
          </Reveal>
        </div>
      </section>
      <section className="section" aria-label="Terms of service details">
        <div className="container">
          <article className="legal-body">
            <p className="legal-updated">Last updated: December 2026 · {site.legalName}</p>

            <h2>Using this website</h2>
            <p>
              By using this site you agree to these terms. Content is provided for general
              information about Synistic Media's services and does not constitute an offer of
              services. Engagements begin only after a written agreement is signed following your
              strategy call.
            </p>
            <p>
              You agree not to misuse the site or its forms — including submitting spam, automated
              abuse, or false information. We may rate-limit or block abusive submissions without
              notice.
            </p>

            <h2>Results &amp; advertising</h2>
            <p>
              Any metrics shown on this site that are labeled as samples are illustrative only.
              Advertising outcomes depend on your market, budget, creative approvals and follow-up
              speed, and are never guaranteed.
            </p>

            <h2>Intellectual property</h2>
            <p>
              The design, copy and branding on this site belong to {site.legalName} unless stated
              otherwise. You may link to our pages and share excerpts with attribution; reproducing
              substantial portions for commercial use requires written permission.
            </p>

            <h2>Third-party services</h2>
            <p>
              Booking calendars, video platforms and social networks linked from this site operate
              under their own terms and privacy policies. We are not responsible for their content
              or availability.
            </p>

            <h2>Limitation of liability</h2>
            <p>
              This site is provided “as is” without warranties of any kind. To the maximum extent
              permitted by law, {site.legalName} is not liable for indirect or consequential losses
              arising from use of this website.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about these terms:{" "}
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a> ·{" "}
              {site.contact.phoneDisplay} · {site.contact.hours}.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
