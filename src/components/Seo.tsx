import { absolute, canonicalUrl, type PageMeta } from "../lib/seo";

/**
 * Per-route head metadata using React 19 native head hoisting
 * (<title>/<meta>/<link> are moved to <head> by React). No helmet dependency.
 */
export default function Seo({
  meta,
  jsonLd = [],
  noindex = false,
}: {
  meta: PageMeta;
  jsonLd?: unknown[];
  noindex?: boolean;
}) {
  const canonical = canonicalUrl(meta.path);
  const ogImage = absolute(meta.ogImage);
  return (
    <>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <link rel="canonical" href={canonical} />
      {noindex ? <meta name="robots" content="noindex, follow" /> : null}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Synistic Media" />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={ogImage} />
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(data)}
        </script>
      ))}
    </>
  );
}
