import { env } from "./env";
import { site } from "../content/site";

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  ogImage: string;
}

export function canonicalUrl(path: string): string {
  return `${env.siteUrl()}${path === "/" ? "" : path}`;
}

export function absolute(path: string): string {
  return path.startsWith("http") ? path : `${env.siteUrl()}${path}`;
}

const orgId = `${env.siteUrl()}/#organization`;

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": orgId,
    name: site.name,
    url: `${env.siteUrl()}/`,
    email: site.contact.email,
    telephone: site.contact.phoneHref,
    description: site.footer.blurb,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.contact.streetAddress,
      addressLocality: site.contact.addressLocality,
      addressCountry: site.contact.addressCountry,
    },
    areaServed: "United States",
    founder: { "@type": "Person", name: site.founder.name },
    sameAs: site.socials.map((s) => s.href),
    makesOffer: site.services.map((s) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: s.title, description: s.outcome },
    })),
  };
}

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: site.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absolute(it.path),
    })),
  };
}
