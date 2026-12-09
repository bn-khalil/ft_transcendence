import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

import PageLoading from "../Loadings/PageLoading";

export default function MainLayoutNavbar() {
  const { hash, pathname } = useLocation();
  const navigation = useNavigationType();
  const content = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    const changedPage = previousPath.current !== pathname;
    previousPath.current = pathname;
    if (hash === "#for-employers") {
      const frame = requestAnimationFrame(() => document.getElementById("for-employers")?.scrollIntoView());
      return () => cancelAnimationFrame(frame);
    }
    if (changedPage && navigation !== "POP") {
      window.scrollTo(0, 0);
      content.current?.focus({ preventScroll: true });
    }
  }, [hash, navigation, pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--hp-canvas)] text-[var(--hp-ink)]">
      <a href="#public-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--hp-surface)] focus:px-4 focus:py-3">Skip to content</a>
      <Header />
      <main ref={content} id="public-content" tabIndex={-1} className="flex-1 focus-visible:outline-none">
        <Suspense fallback={<PageLoading />}><Outlet /></Suspense>
      </main>
      <Footer />
    </div>
  );
}
