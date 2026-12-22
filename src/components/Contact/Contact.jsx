import { useEffect, useRef, useState } from "react";
import "./Contact.scss";

/* ───────────── Dummy data (swap with your own) ───────────── */
const EMAIL = "divyanshu2003.dev@gmail.com";
const NAME = "DG";
const YEAR = "2026";

const SOCIALS = [
  { id: "github", name: "GitHub", note: "My code & projects", href: "https://github.com/Divyanshu6928" },
  { id: "linkedin", name: "LinkedIn", note: "Professional network", href: "https://www.linkedin.com/in/divyanshuji" },
  { id: "instagram", name: "Instagram", note: "Creative side", href: "https://instagram.com/divyanshu.priv" },
];

const HEADLINE = ["Have a project", "in mind?"];

/* ───────────── Icons ───────────── */
const Svg = ({ children, size = 24, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);
const ICONS = {
  github: (s) => <Svg size={s}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" /><path d="M9 18c-4.51 2-5-2-7-2" /></Svg>,
  linkedin: (s) => <Svg size={s}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></Svg>,
  figma: (s) => (
    <Svg size={s}>
      <path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z" /><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z" />
      <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z" /><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z" /><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z" />
    </Svg>
  ),
  instagram: (s) => <Svg size={s}><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><path d="M17.5 6.5h.01" /></Svg>,
  arrow: (s) => <Svg size={s}><path d="M7 7h10v10" /><path d="M7 17 17 7" /></Svg>,
  copy: (s) => <Svg size={s}><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></Svg>,
  check: (s) => <Svg size={s}><path d="M20 6 9 17l-5-5" /></Svg>,
};

/* cursor light on any element (sets --px/--py in px) */
const trackLight = (e) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--px", `${e.clientX - r.left}px`);
  el.style.setProperty("--py", `${e.clientY - r.top}px`);
};

/* ───────────── Contact ───────────── */
export default function Contact() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.08 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, []);

  const onMove = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); } catch { /* clipboard blocked: still show feedback */ }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="contact" className="contact">
      <div className="contact__inner">
        <div ref={ref} className={`ct-card${inView ? " is-in" : ""}`} onPointerMove={onMove}>
          {/* top row */}
          <div className="ct-top">
            <span className="ct-badge"><i />Available for opportunities</span>
            <a className="ct-top__arrow" href={`mailto:${EMAIL}`} aria-label="Send me an email">{ICONS.arrow(20)}</a>
          </div>

          <h2>
            {HEADLINE.map((line, i) => (
              <span className="ct-line" key={i}>
                {line.split(" ").map((w, j) => <span key={j}><span className="w">{w}</span>{" "}</span>)}
              </span>
            ))}
            <span className="ct-line ct-line--muted">
              {"Let's make it happen.".split(" ").map((w, j) => <span key={j}><span className="w">{w}</span>{" "}</span>)}
            </span>
          </h2>

          <p className="ct-lead">
            Whether it's an exciting opportunity, a creative collaboration, or just a conversation about technology, my inbox is open.
          </p>

          {/* CTA */}
          <div className="ct-cta" onPointerMove={trackLight}>
            <a className="ct-cta__main" href={`mailto:${EMAIL}`}>
              <span className="ct-cta__eyebrow">Get in touch</span>
              <strong>Let's talk.</strong>
              <span className="ct-cta__row">
                <span>Send me an email</span>
                <i>{ICONS.arrow(22)}</i>
              </span>
            </a>
            <button type="button" className={`ct-copy${copied ? " is-done" : ""}`} onClick={copy} aria-live="polite">
              <span className="ct-copy__ic">{copied ? ICONS.check(16) : ICONS.copy(16)}</span>
              <span className="ct-copy__txt">{copied ? "Copied!" : EMAIL}</span>
            </button>
          </div>

          <hr />

          <h3>Find me elsewhere</h3>
          <div className="ct-grid">
            {SOCIALS.map((s) => (
              <a key={s.id} className="ct-tile" href={s.href} target="_blank" rel="noreferrer" onPointerMove={trackLight}>
                <span className="ct-tile__icon">{ICONS[s.id](26)}</span>
                <span className="ct-tile__name">{s.name} <i>{ICONS.arrow(18)}</i></span>
                <span className="ct-tile__note">{s.note}</span>
              </a>
            ))}
          </div>

          <hr />

          <footer className="ct-foot">
            <span>© {YEAR} {NAME}. All rights reserved.</span>
            <span>Designed &amp; built by {NAME}.</span>
          </footer>
        </div>
      </div>
    </section>
  );
}