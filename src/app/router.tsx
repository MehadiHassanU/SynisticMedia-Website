import { Suspense, lazy, useEffect, useRef } from "react";
import { Outlet, ScrollRestoration, createBrowserRouter, useLocation } from "react-router-dom";
import { routeLoaders } from "../lib/routes";
import { refreshScrollTriggers } from "../lib/motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ConsentBanner, Cursor, Grain, Preloader, ScrollProgress } from "../components/Effects";
import ErrorBoundary from "./ErrorBoundary";
import MotionRuntime from "./providers";
import Home from "../pages/Home";

// Home is eager (it's the LCP route) — every other page stays lazy.
const Services = lazy(routeLoaders["/services"]);
const HowItWorks = lazy(routeLoaders["/how-it-works"]);
const About = lazy(routeLoaders["/about"]);
const Contact = lazy(routeLoaders["/contact"]);
const Privacy = lazy(routeLoaders["/privacy"]);
const Terms = lazy(routeLoaders["/terms"]);
const NotFound = lazy(() => import("../pages/NotFound"));

function RouteSkeleton() {
  return (
    <div className="container route-skeleton" aria-label="Loading page" role="status">
      <div className="skeleton-line" style={{ width: "38%" }} />
      <div className="skeleton-line" style={{ width: "72%", height: 42 }} />
      <div className="skeleton-line" style={{ width: "88%", height: 42 }} />
      <div className="skeleton-line" style={{ width: "55%" }} />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

function RootLayout() {
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Move focus to the top of the new page for keyboard/screen-reader users.
    mainRef.current?.focus({ preventScroll: true });
    // Refresh after lazy chunks/fonts settle — a single early refresh races them.
    const timers = [120, 600, 1500].map((ms) =>
      window.setTimeout(() => refreshScrollTriggers(), ms),
    );
    document.fonts?.ready.then(() => refreshScrollTriggers()).catch(() => {});
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [location.pathname]);

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <MotionRuntime />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Preloader />
      <ScrollProgress />
      <Cursor />
      <Grain />
      <Navbar />
      <main id="main" ref={mainRef} tabIndex={-1} style={{ flex: 1 }}>
        <div key={location.pathname} className="page-enter">
          <Suspense fallback={<RouteSkeleton />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <Footer />
      <ConsentBanner />
      <ScrollRestoration />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      { index: true, element: <Home /> },
      { path: "services", element: <Services /> },
      { path: "how-it-works", element: <HowItWorks /> },
      { path: "about", element: <About /> },
      { path: "contact", element: <Contact /> },
      { path: "privacy", element: <Privacy /> },
      { path: "terms", element: <Terms /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
