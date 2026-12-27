import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { site } from "../content/site";
import { track } from "../lib/analytics";
import { setScrollLocked, useMotionMode } from "../lib/motion";
import { prefetchRoute } from "../lib/routes";
import Button from "./Button";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";

/** Sticky nav (M12): shrinks + blurs after 120px, hides on scroll-down. */
export default function Navbar() {
  const { mode } = useMotionMode();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  // Stable identity: MobileMenu's mount effect must not re-run (refocus) on Navbar re-renders.
  const closeMenu = useCallback(() => setOpen(false), []);

  // Scroll state
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 120);
      if (mode === "reduced" || open) {
        setHidden(false);
      } else if (y > 340 && y > lastY + 6) {
        setHidden(true);
      } else if (y < lastY - 4) {
        setHidden(false);
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mode, open]);

  // Scroll lock + focus restore for the mobile menu (M13)
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      document.body.classList.add("menu-open");
      setScrollLocked(true);
    } else {
      document.body.classList.remove("menu-open");
      setScrollLocked(false);
      if (wasOpen.current) {
        wasOpen.current = false;
        // MobileMenu's inert cleanup is a passive effect and may not have
        // run yet; an inert toggle cannot receive focus. Clear it first.
        document
          .querySelectorAll("main, footer, header.navbar")
          .forEach((el) => el.removeAttribute("inert"));
        toggleRef.current?.focus();
      }
    }
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  // Close when resizing up to desktop widths
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 901px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false);
    };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const warm = (to: string) => () => prefetchRoute(to);

  return (
    <>
      <header
        className={[
          "navbar",
          scrolled && mode !== "reduced" ? "is-scrolled" : "",
          hidden && mode !== "reduced" ? "is-hidden" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="container navbar-inner">
          <Link to="/" className="navbar-logo" onMouseEnter={warm("/")} onFocus={warm("/")}>
            <Logo />
          </Link>

          <nav className="navbar-links" aria-label="Primary">
            {site.nav
              .filter((n) => n.to !== "/contact")
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className="navbar-link"
                  onMouseEnter={warm(item.to)}
                  onFocus={warm(item.to)}
                  onClick={() => track("nav_click", { where: "desktop", to: item.to })}
                >
                  {item.label}
                </NavLink>
              ))}
            <span className="navbar-cta" onMouseEnter={warm("/contact")} onFocus={warm("/contact")}>
              <Button to="/contact" magnetic>
                Book a call
              </Button>
            </span>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className="navbar-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {open && (
        <div id="mobile-menu">
          <MobileMenu onClose={closeMenu} />
        </div>
      )}
    </>
  );
}
