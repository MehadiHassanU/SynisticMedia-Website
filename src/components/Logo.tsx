/** Inline SVG wordmark (replaces the 21 KB PNG, D19). Uses the page font. */
export default function Logo({ title = "Synistic Media" }: { title?: string }) {
  return (
    <svg viewBox="0 0 252 40" role="img" aria-label={title} focusable="false">
      <title>{title}</title>
      <text
        x="0"
        y="30"
        fontFamily="'Archivo Variable', Archivo, Arial, sans-serif"
        fontSize="30"
        fontWeight="800"
        letterSpacing="-1.5"
        style={{ fill: "var(--blue)" }}
        textLength="148"
        lengthAdjust="spacingAndGlyphs"
      >
        SYNISTIC
      </text>
      <text
        x="156"
        y="30"
        fontFamily="'Archivo Variable', Archivo, Arial, sans-serif"
        fontSize="30"
        fontWeight="400"
        letterSpacing="0.5"
        style={{ fill: "var(--paper)" }}
        textLength="92"
        lengthAdjust="spacingAndGlyphs"
      >
        MEDIA
      </text>
    </svg>
  );
}
