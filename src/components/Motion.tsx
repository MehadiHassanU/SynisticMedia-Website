import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Plus } from "lucide-react";
import { cx } from "../lib/format";
import { useInView, useMotionMode } from "../lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Fade+rise (default) or clip-path wipe (M9). */
  variant?: "rise" | "mask";
  delay?: number;
  as?: "div" | "span" | "li" | "article" | "figure";
}

export function Reveal({
  children,
  className,
  variant = "rise",
  delay = 0,
  as = "div",
}: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const Tag = as as "div";
  return (
    <Tag
      ref={ref}
      className={cx("reveal", variant === "mask" && "reveal--mask", inView && "is-in", className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

interface SplitLinesProps {
  /** Each entry becomes one visual line; words inside animate with stagger (M2). */
  lines: string[];
  className?: string;
  /** Word rendered in blue when it equals this string (case-insensitive). */
  accentWord?: string;
}

export function SplitLines({ lines, className, accentWord }: SplitLinesProps) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  let wordIndex = 0;
  return (
    <span ref={ref} className={cx(inView && "is-in", className)}>
      {lines.map((line, li) => (
        <span key={li} className="split-line" style={{ display: "block" }}>
          {line.split(" ").map((word, wi) => {
            const delay = Math.min(wordIndex++ * 80, 720);
            const accent = accentWord && word.toUpperCase() === accentWord.toUpperCase();
            return (
              <span key={wi} className="w-mask" aria-hidden="true">
                <span
                  className="w-inner"
                  style={
                    {
                      "--word-delay": `${delay}ms`,
                      color: accent ? "var(--blue)" : undefined,
                    } as CSSProperties
                  }
                >
                  {word}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

interface CounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}

export function Counter({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1200,
  className,
}: CounterProps) {
  const { mode } = useMotionMode();
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || mode !== "full") return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4); // easeOutQuart
      setDisplay(value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, mode, value, duration]);

  const finalText = `${prefix}${value.toFixed(decimals)}${suffix}`;
  const shownValue = mode === "reduced" ? value : display;
  const shown = `${prefix}${shownValue.toFixed(decimals)}${suffix}`;
  return (
    <span ref={ref} className={cx("mono", className)} aria-label={finalText} role="img">
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

export function Marquee({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <div className={cx("marquee", className)} role="marquee" aria-label={label}>
      <div className="marquee-track">{children}</div>
      <div className="marquee-track" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

interface AccordionProps {
  items: { id: number | string; q: string; answer: string }[];
}

export function Accordion({ items }: AccordionProps) {
  const baseId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [open, setOpen] = useState<number>(0);
  return (
    <div>
      {items.map((item, i) => {
        const isOpen = open === i;
        const btnId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;
        return (
          <div key={item.id} className="accordion-item">
            <h3>
              <button
                id={btnId}
                className="accordion-trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span>{item.q}</span>
                <Plus size={22} className="accordion-icon" aria-hidden="true" />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={cx("accordion-panel", isOpen && "is-open")}
            >
              <div className="accordion-panel-inner">
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface MagneticProps {
  children: ReactNode;
  strength?: number;
}

/** Subtle magnetic pull (M5) — max 6px, pointer:fine + full motion only. */
export function Magnetic({ children, strength = 6 }: MagneticProps) {
  const { mode } = useMotionMode();
  const ref = useRef<HTMLSpanElement>(null);

  const onMove = (e: ReactPointerEvent) => {
    const el = ref.current;
    if (!el || mode !== "full") return;
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.transform = `translate(${x * strength}px, ${y * strength * 0.6}px)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onBlur={onLeave}
      style={{ display: "inline-flex", transition: "transform 400ms cubic-bezier(.34,1.56,.64,1)" }}
    >
      {children}
    </span>
  );
}
