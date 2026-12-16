"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const COVER_MS = 160;
const REVEAL_MS = 360;

export default function PageTransition({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [overlay, setOverlay] = useState("idle");
  const overlayRef = useRef("idle");
  const lastPath = useRef(pathname);
  const revealMs = useRef(REVEAL_MS);
  const navigateTimer = useRef(null);
  const revealTimer = useRef(null);
  const safetyTimer = useRef(null);

  const setOverlayState = (next) => {
    overlayRef.current = next;
    setOverlay(next);
  };

  useEffect(() => {
    const handleClick = (event) => {
      if (event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (overlayRef.current !== "idle") return;

      const anchor = event.target?.closest?.("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;

      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      if (url.pathname.startsWith("/api/")) return;
      if (url.pathname === window.location.pathname) return;

      event.preventDefault();
      event.stopPropagation();

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      revealMs.current = reducedMotion ? 0 : REVEAL_MS;
      setOverlayState("cover");

      const target = url.pathname + url.search + url.hash;
      navigateTimer.current = window.setTimeout(() => {
        router.push(target);
      }, reducedMotion ? 0 : COVER_MS);

      safetyTimer.current = window.setTimeout(() => {
        if (overlayRef.current !== "cover") return;
        setOverlayState("reveal");
        revealTimer.current = window.setTimeout(() => setOverlayState("idle"), revealMs.current);
      }, 6000);
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      window.clearTimeout(navigateTimer.current);
      window.clearTimeout(revealTimer.current);
      window.clearTimeout(safetyTimer.current);
    };
  }, [router]);

  useEffect(() => {
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;
    if (overlayRef.current !== "cover") return;

    window.clearTimeout(safetyTimer.current);
    const frame = window.requestAnimationFrame(() => {
      setOverlayState("reveal");
      revealTimer.current = window.setTimeout(() => setOverlayState("idle"), revealMs.current);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <>
      <div key={pathname} className="page-transition phase-enter">
        {children}
      </div>
      <div className={`route-overlay route-overlay-${overlay}`} aria-hidden="true" />
    </>
  );
}
