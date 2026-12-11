import { Reveal } from "../components/Motion";

export default function SectionHeading({
  eyebrow,
  title,
  meta,
}: {
  eyebrow: string;
  title: string;
  meta?: string;
}) {
  return (
    <div className="section-head">
      <div className="section-head-text">
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
        </Reveal>
      </div>
      {meta && (
        <Reveal delay={120} className="section-head-meta">
          {meta}
        </Reveal>
      )}
    </div>
  );
}
