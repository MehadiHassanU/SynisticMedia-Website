import { ArrowRight } from "lucide-react";
import { site } from "../content/site";
import Seo from "../components/Seo";
import Button from "../components/Button";
import { Reveal } from "../components/Motion";
import "./NotFound.css";

export default function NotFound() {
  return (
    <>
      <Seo meta={site.pageMeta.notFound} noindex />
      <section className="notfound" aria-label="Page not found">
        <div className="container">
          <Reveal>
            <div className="notfound-code" aria-hidden="true">
              404
            </div>
            <h1>This page wandered off</h1>
            <p>
              The URL you followed doesn't lead anywhere — try the front door, or tell us what you
              were looking for.
            </p>
            <div className="notfound-actions">
              <Button to="/" magnetic>
                Back home <ArrowRight size={17} aria-hidden="true" />
              </Button>
              <Button to="/contact" variant="secondary">
                Talk to us
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
