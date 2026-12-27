import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { site } from "../content/site";
import { breadcrumbJsonLd } from "../lib/seo";
import Seo from "../components/Seo";
import BookingEmbed from "../components/BookingEmbed";
import { Reveal, SplitLines } from "../components/Motion";
import ContactForm from "../sections/ContactForm";
import "./Contact.css";

export default function Contact() {
  const c = site.contact;
  return (
    <>
      <Seo
        meta={site.pageMeta.contact}
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ]}
      />
      <section className="page-hero">
        <div className="blueprint" aria-hidden="true" />
        <div className="container" style={{ position: "relative" }}>
          <Reveal>
            <p className="eyebrow">Contact</p>
            <h1>
              <SplitLines lines={["Contact", "us"]} />
              <span className="sr-only">Contact us</span>
            </h1>
            <p className="lead">Ready to grow your enrollment? Let's talk.</p>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-label="Get in touch">
        <div className="container contact-grid">
          <div className="contact-info">
            <Reveal>
              <h2>Get in touch</h2>
              <p>
                {c.responsePromise} Prefer to skip the form? Book a call directly below, or reach us
                here:
              </p>

              <div className="contact-method">
                <Mail className="contact-icon" size={30} aria-hidden="true" />
                <div>
                  <h3>Email</h3>
                  <a href={`mailto:${c.email}`}>{c.email}</a>
                  <p className="method-sub">Best for documents &amp; screenshots</p>
                </div>
              </div>

              <div className="contact-method">
                <Phone className="contact-icon" size={30} aria-hidden="true" />
                <div>
                  <h3>Phone</h3>
                  <a href={`tel:${c.phoneHref}`}>{c.phoneDisplay}</a>
                  <p className="method-sub">Tap to call on mobile</p>
                </div>
              </div>

              <div className="contact-method">
                <MapPin className="contact-icon" size={30} aria-hidden="true" />
                <div>
                  <h3>Address</h3>
                  <p>{c.addressDisplay}</p>
                </div>
              </div>

              <div className="contact-method">
                <Clock3 className="contact-icon" size={30} aria-hidden="true" />
                <div>
                  <h3>Office hours</h3>
                  <p>{c.hours}</p>
                  <p className="method-sub">Email replies within one business day</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={140} className="contact-booking">
              <BookingEmbed />
            </Reveal>
          </div>

          <Reveal delay={100} className="contact-form-col">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
