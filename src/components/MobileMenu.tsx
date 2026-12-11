import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import { site } from "../content/site";
import { track } from "../lib/analytics";

interface MobileMenuProps {
  onClose: () => void;
}

/** Full-screen menu (M13): focus trap, Esc closes, staggered links. */
export default function MobileMenu({ onClose }: MobileMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    // aria-modal alone does not hide background from SR browse mode — inert does.
    const background = document.querySelectorAll("main, footer, header.navbar");
    background.forEach((el) => el.setAttribute("inert", ""));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && rootRef.current) {
        const focusables = rootRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled])",
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      background.forEach((el) => el.removeAttribute("inert"));
    };
  }, [onClose]);

  return (
    <div ref={rootRef} className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
      <button
        ref={closeRef}
        type="button"
        className="mobile-menu-close"
        aria-label="Close menu"
        onClick={onClose}
      >
        <X size={22} aria-hidden="true" />
      </button>
      <nav aria-label="Mobile">
        {site.nav.map((item, i) => (
          <NavLink
            key={item.to}
            to={item.to}
            className="mobile-menu-link"
            style={{ "--i": i } as React.CSSProperties}
            onClick={() => {
              track("nav_click", { where: "mobile", to: item.to });
              onClose();
            }}
          >
            <span className="mobile-menu-index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <p className="mobile-menu-foot">
        {site.contact.email} · {site.contact.hours}
      </p>
    </div>
  );
}
