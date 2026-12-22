import { useEffect, useRef, useState } from "react";
import "./education.scss";

/* ───────────── Dummy data (swap with your own) ───────────── */
const EDU = {
  status: "Currently pursuing",
  school: "Indian Institute of Technology Madras",
  degree: "Bachelor of Science — Data Science and Applications",
  level: "3rd Year Undergraduate",
  year: 3,
  totalYears: 4,
  subtitle: "Where my technical foundation began.",
  // Put the official IITM logo in src/assets (e.g. iitm-logo.png), import it at the top
  // (import iitmLogo from "./assets/iitm-logo.png";) and set: logo: iitmLogo
  logo: "https://ik.imagekit.io/ozdackfq4/IIT_Madras_Logo.svg.webp",
  logoAlt: "IIT Madras logo",
  logoFallback: "IITM", // shown until a logo file is set
};

const HIGHLIGHTS = [
  { id: "focus", icon: "cap", title: "Academic Focus", text: "Data Science & Computing" },
  { id: "solve", icon: "code", title: "Problem Solving", text: "Competitive Programming" },
];

const COURSES = ["Statistics", "Mathematics", "Machine Learning", "Business Analytics"];

/* ───────────── Icons ───────────── */
const Svg = ({ children, size = 24, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);
const ICONS = {
  cap: (
    <Svg><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" /><path d="M22 10v6" /><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" /></Svg>
  ),
  code: <Svg><path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" /></Svg>,
  layers: (
    <Svg><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" /></Svg>
  ),
};

/* ───────────── Reveal on scroll ───────────── */
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/* cursor light on any element (sets --px/--py in px) */
const trackLight = (e) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--px", `${e.clientX - r.left}px`);
  el.style.setProperty("--py", `${e.clientY - r.top}px`);
};

/* ───────────── Education ───────────── */
export default function Education() {
  const [ref, inView] = useInView();
  const [pop, setPop] = useState(null);

  const onMove = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--ry", `${(x - 0.5) * 2.4}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 2.4}deg`);
  };
  const onLeave = () => {
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  };

  return (
    <section id="education" className="education">
      <div className="education__inner">
        <article
          ref={ref}
          className={`edu-card${inView ? " is-in" : ""}`}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          <header className="edu-head">
            <span className="edu-eyebrow"><b>04</b> Education</span>
            <h2>
              {"Education & Learning".split(" ").map((w, i) => (
                <span key={i}><span className="w">{w}</span>{" "}</span>
              ))}
            </h2>
            <p>{EDU.subtitle}</p>
          </header>

          {/* current degree */}
          <div className="edu-now" onPointerMove={trackLight}>
            <div className="edu-now__row">
              <div className={`edu-logo${EDU.logo ? " has-img" : ""}`}>
                {EDU.logo ? (
                  <img src={EDU.logo} alt={EDU.logoAlt} loading="lazy" />
                ) : (
                  <span aria-hidden="true">{EDU.logoFallback}</span>
                )}
              </div>

              <div className="edu-now__text">
                <span className="edu-badge"><i />01 · {EDU.status}</span>
                <h3>{EDU.school}</h3>
                <p className="edu-now__degree">{EDU.degree}</p>
              </div>
            </div>
            <div className="edu-now__level">
              <span>{EDU.level}</span>
              <ol className="edu-steps" aria-label={`Year ${EDU.year} of ${EDU.totalYears}`}>
                {Array.from({ length: EDU.totalYears }, (_, i) => (
                  <li key={i} className={i + 1 < EDU.year ? "is-done" : i + 1 === EDU.year ? "is-now" : ""}>
                    <span>Y{i + 1}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* highlights */}
          <div className="edu-grid">
            {HIGHLIGHTS.map((h) => (
              <div key={h.id} className={`edu-tile${pop === h.id ? " is-pop" : ""}`} onPointerMove={trackLight}
                   onClick={() => { setPop(h.id); setTimeout(() => setPop(null), 600); }}>
                <span className="edu-tile__icon">{ICONS[h.icon]}</span>
                <h4>{h.title}</h4>
                <p>{h.text}</p>
              </div>
            ))}

            <div className="edu-tile edu-tile--wide" onPointerMove={trackLight}>
              <span className="edu-tile__icon">{ICONS.layers}</span>
              <h4>Relevant Coursework</h4>
              <ul className="edu-courses">
                {COURSES.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}