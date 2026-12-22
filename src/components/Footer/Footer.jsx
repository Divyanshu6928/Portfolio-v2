import { useEffect, useRef, useState } from "react";
import "./footer.scss";

/* ───────────── Dummy data (swap with your own) ───────────── */
const MONOGRAM = "DG";
const FULL_NAME = "Divyanshu Gupta";
const YEAR = "2026";
const LINES = ["Make it work.", "Make it simple.", "Make it matter."];

const ArrowUp = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 7-7 7 7" /><path d="M12 19V5" />
  </svg>
);

export default function Footer() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onMove = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const toTop = () => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <footer ref={ref} className={`site-footer${inView ? " is-in" : ""}`} onPointerMove={onMove}>
      <div className="site-footer__body">
        <div className="ft-main">
          <div className="ft-left">
            <span className="ft-eyebrow">A personal signature</span>

            <ul className="ft-lines">
              {LINES.map((l, i) => (
                <li key={l} className={i === LINES.length - 1 ? "is-last" : ""} style={{ "--k": i }}>
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="ft-mark" aria-label={MONOGRAM}>
            {MONOGRAM.split("").map((c, i) => <span key={i} className="ft-mark__c" style={{ "--k": i }}>{c}</span>)}
          </div>
        </div>

        <div className="ft-bar">
          <span className="ft-bar__copy">© {YEAR} · {FULL_NAME}</span>
          <button type="button" className="ft-top" onClick={toTop}>
            Back to top <i><ArrowUp /></i>
          </button>
        </div>
      </div>
    </footer>
  );
}