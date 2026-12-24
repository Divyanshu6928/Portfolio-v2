import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Buttery page scrolling for the whole site. Renders nothing; mount it once in App.
 * - mouse wheel / trackpad / keyboard are smoothed; touch keeps the phone's native (already smooth) scroll
 * - navbar links (#about, #skills …) glide to their section
 * - skipped entirely for visitors who asked their system for reduced motion
 * - the instance is exposed as window.__lenis so other code (e.g. "Back to top") can use it
 */

// gentle ease-out: fast start, long soft landing
const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export default function SmoothScroll({
  lerp = 0.085,      // 0.05 = floatier, 0.15 = snappier
  wheelMultiplier = 1,
  anchorDuration = 1.4, // seconds for navbar / hash-link jumps
}) {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;

    const lenis = new Lenis({
      lerp,
      wheelMultiplier,
      smoothWheel: true,
      anchors: { duration: anchorDuration, easing: easeOutExpo },
      autoRaf: true,
    });
    window.__lenis = lenis;

    return () => {
      lenis.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, [lerp, wheelMultiplier, anchorDuration]);

  return null;
}