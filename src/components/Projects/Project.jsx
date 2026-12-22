import { useEffect, useRef, useState } from "react";
import "./project.scss";

/* ───────────── Dummy data (swap with your own) ───────────── */
const YEAR = "2026";

const CATEGORIES = [
  {
    id: "development",
    label: "Development",
    icon: "code",
    previewIcon: "monitor",
    projects: [
      {
        name: "Moodify",
        kind: "Full-Stack Application",
        desc: "A mood-based music recommendation platform that detects facial expressions and suggests songs accordingly.",
        tags: ["React", "Node.js", "MongoDB"],
        image: "https://ik.imagekit.io/ozdackfq4/backend/moodify/Moodify%20Headphone%20Soundwave%20Logo.png?updatedAt=1797263397012", // optional preview image URL
        link: "https://backend-2-iyr1.onrender.com/",
      },
      {
        name: "Cognara",
        kind: "AI-powered Application",
        desc: "An AI-powered conversational platform with chat functionality and model integration.",
        tags: ["React", "Node.js", "GenAI"],
        image: "https://ik.imagekit.io/ozdackfq4/cognara.png",
        link: "https://github.com/Divyanshu6928/Backend/tree/main/Cognara",
      },
    ],
  },
  {
    id: "design",
    label: "Design",
    icon: "figma",
    previewIcon: "figma",
    projects: [
      {
        name: "PW LeapX Redesign",
        kind: "Product Design",
        desc: "User-centric product design with research-driven interfaces and interactive prototypes.",
        tags: ["Figma", "UX Research", "Prototyping"],
        image: "https://ik.imagekit.io/ozdackfq4/QRdv4U7Cg8iFGFQr5WFha2O5S8.webp",
        link: "https://pwleapx.com/",
      },
      {
        name: "YourLab",
        kind: "Mobile Design",
        desc: "Healthcare Access for Every Indian. A complete platform connecting patients with verified healthcare providers, powered by technology and a human local network.",
        tags: ["Figma", "UI Design", "UX"],
        image: "https://ik.imagekit.io/ozdackfq4/Screenshot%202026-12-22%20at%204.51.35%E2%80%AFPM.png",
        link: "https://www.figma.com/design/5Sl1GXDGYUsWqo7CufNxEH/YourLabs?m=auto&t=e4IOM8PzzP1vVTG2-6",
      },
    ],
  },
];

const TITLE = ["Selected", "Projects."];

/* ───────────── Icons ───────────── */
const Svg = ({ children, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);
const ICONS = {
  code: (s) => <Svg size={s}><path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" /></Svg>,
  figma: (s) => (
    <Svg size={s}>
      <path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z" /><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z" />
      <path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z" /><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z" /><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z" />
    </Svg>
  ),
  monitor: (s) => <Svg size={s}><rect width="20" height="14" x="2" y="3" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" /></Svg>,
  arrow: (s) => <Svg size={s}><path d="M7 17 17 7" /><path d="M8 7h9v9" /></Svg>,
};

/* ───────────── One project row ───────────── */
function Row({ p, n, previewIcon }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--px", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--py", `${e.clientY - r.top}px`);
  };

  return (
    <article ref={ref} className="pj-row" style={{ "--n": n }} onPointerMove={onMove}>
      <div className="pj-row__left">
        <a className="pj-row__media" href={p.link} target="_blank" rel="noreferrer" aria-label={`Open ${p.name}`} tabIndex={-1}>
          {p.image ? (
            <img src={p.image} alt={`${p.name} preview`} loading="lazy" />
          ) : (
            <div className="pj-row__ph">
              {ICONS[previewIcon](32)}
              <span>Preview</span>
            </div>
          )}
          <span className="pj-row__go" aria-hidden="true">{ICONS.arrow(18)}</span>
        </a>
        <ul className="pj-tags">
          {p.tags.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>

      <div className="pj-row__info">
        <span className="pj-row__no">Project {String(n).padStart(2, "0")}</span>
        <h3>{p.name}</h3>
        <span className="pj-row__kind">{p.kind}</span>
        <p>{p.desc}</p>
        <a className="pj-link" href={p.link} target="_blank" rel="noreferrer">
          View project <i>{ICONS.arrow(16)}</i>
        </a>
      </div>
    </article>
  );
}

/* ───────────── Projects ───────────── */
export default function Project() {
  const [active, setActive] = useState(0);
  const cat = CATEGORIES[active];

  // card shell: reveal + tilt + cursor light
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.06 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const onMove = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const onKey = (e) => {
    const n = CATEGORIES.length;
    let next = null;
    if (e.key === "ArrowRight") next = (active + 1) % n;
    if (e.key === "ArrowLeft") next = (active - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    e.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus();
  };

  return (
    <section id="projects" className="projects">
      <div className="projects__inner">
        <div ref={ref} className={`pj-card${inView ? " is-in" : ""}`} onPointerMove={onMove}>
          <header className="pj-head">
            <span className="pj-eyebrow"><b>05</b> My work / {YEAR}</span>
            <h2>
              {TITLE.map((w, i) => (
                <span key={i}><span className="w">{w}</span>{i < TITLE.length - 1 ? " " : ""}</span>
              ))}
            </h2>
            <p>A collection of ideas turned into digital experiences.</p>

            <div className="pj-tabs" role="tablist" aria-label="Project categories" style={{ "--i": active, "--c": CATEGORIES.length }} onKeyDown={onKey}>
              <span className="pj-tabs__thumb" aria-hidden="true" />
              {CATEGORIES.map((c, i) => (
                <button
                  key={c.id}
                  id={`pj-tab-${c.id}`}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-controls="pj-panel"
                  tabIndex={i === active ? 0 : -1}
                  className={i === active ? "is-on" : ""}
                  onClick={() => setActive(i)}
                >
                  {ICONS[c.icon](18)}
                  {c.label}
                  <em>{c.projects.length}</em>
                </button>
              ))}
            </div>
          </header>

          <div className="pj-list" id="pj-panel" role="tabpanel" aria-labelledby={`pj-tab-${cat.id}`} key={cat.id}>
            {cat.projects.map((p, i) => (
              <Row key={p.name} p={p} n={i + 1} previewIcon={cat.previewIcon} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}