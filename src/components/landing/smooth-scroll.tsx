"use client";

import { useEffect } from "react";
import Lenis from "lenis";

declare global {
  interface Window { __vwLenis?: Lenis }
}

/** Smooth, weighted scrolling on the landing page (off for reduced motion and touch devices). */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    // The walk-through section steps one room at a time and drives this instance to get there.
    window.__vwLenis = lenis;
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); window.__vwLenis = undefined; };
  }, []);
  return null;
}
