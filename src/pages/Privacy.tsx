import { site } from "../content/site";
import Seo from "../components/Seo";
import { Reveal } from "../components/Motion";
import "./Legal.css";

export default function Privacy() {
  return (
    <>
      <Seo meta={site.pageMeta.privacy} />
      <section className="page-hero">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Legal</p>
            <h1>Privacy Policy</h1>
          </Reveal>
        </div>
      </section>
      <section className="section" aria-label="Privacy policy details">
        <div className="container">
          <article className="legal-body">
            <p className="legal-updated">Last updated: December 2026 · {site.legalName}</p>
            <p>
              Synistic Media (“we”, “us”) respects your privacy. This policy explains what personal
              data we collect through this website, why, and the choices you have. If you have
              questions, contact us at{" "}
              <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
            </p>

            <h2>What we collect</h2>
            <ul>
              <li>
                <strong>Form submissions:</strong> your name, email address, optional phone number,
                your center's name, your stated goal and any message you send us.
              </li>
              <li>
                <strong>Security data:</strong> a hashed version of your IP address (never the raw
                address) used solely to rate-limit form abuse, plus a bot-detection token from
                Cloudflare Turnstile.
              </li>
              <li>
                <strong>Measurement data (only with consent):</strong> if you accept
                analytics/advertising tags, our measurement providers may set cookies and record
                page views and campaign interactions. Declining keeps measurement to basic,
                cookie-free first-party counts.
              </li>
            </ul>

            <h2>How we use it</h2>
            <ul>
              <li>To reply to your enquiry and schedule a strategy call.</li>
              <li>To prepare for that call (e.g. reviewing your center's public presence).</li>
              <li>To protect the form against spam and abuse.</li>
              <li>With your consent, to measure marketing performance and improve our ads.</li>
            </ul>
            <p>We never sell your personal data, and we never share it with data brokers.</p>

            <h2>Who we share it with</h2>
            <ul>
              <li>
                Supabase (database hosting) and Cloudflare (bot protection) as our processors.
              </li>
              <li>Your chosen booking provider (e.g. Calendly or Cal.com) if you book a call.</li>
              <li>Measurement providers (e.g. Google, Meta) only after you accept cookies.</li>
            </ul>

            <h2>Retention</h2>
            <p>
              Enquiry data is kept for up to 24 months, then deleted. Rate-limit hashes rotate daily
              and are kept for 30 days. You may request earlier deletion at any time.
            </p>

            <h2>Your rights</h2>
            <p>
              You may request access, correction, export or deletion of your personal data, and opt
              out of any marketing contact, by emailing {site.contact.email}. If you are a
              California resident, you also have the right to know what categories of personal
              information we hold and to request that we do not sell or share it (we do not sell
              personal information). We respond within 30 days.
            </p>

            <h2>Cookies</h2>
            <p>
              This site sets only the cookies required for security and (with your consent)
              measurement. Your choice is stored on your device and you can change it by clearing
              site data or contacting us.
            </p>

            <h2>Changes</h2>
            <p>
              We will post updates on this page with a revised date. Material changes will be
              highlighted here for at least 30 days.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
