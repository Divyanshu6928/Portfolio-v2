import { useEffect, useRef, useState } from "react";
import "./experience.scss";

/* ───────────── Dummy data (swap with your own) ───────────── */
const EXPERIENCES = [
  {
    id: "pwleapx",
    short: "PW",
    company: "PWLeapX",
    role: "Product Designer Intern",
    type: "Internship",
    duration: "8–9 Months",
    department: "Product Design",
    tools: ["Figma", "UX Research", "Wireframing", "Prototyping"],
    projects: [
      {
        title: "Sahiloan",
        desc: "A modern loan management system designed to simplify loan applications, approvals, repayments, and customer management for financial institutions and lending businesses.",
        tags: ["UI/UX", "Figma"],
        image: "https://ik.imagekit.io/ozdackfq4/sahiloan.webp", // optional: paste an image URL to replace the placeholder
        link: "https://www.figma.com/design/oMsqMIae3bNswv7WseSwiQ/Sahiloan?node-id=697-2575&t=igvgLFAz119luBzf-1", // optional: case study / live link
      },
      {
        title: "Souli",
        desc: "A mobile app design concept focused on emotional wellness, self-reflection, and mindful conversations, helping users build emotional resilience through AI-guided support and personalized insights.",
        tags: ["Research", "Prototyping"],
        image: "https://ik.imagekit.io/ozdackfq4/Souli.webp",
        link: "https://www.figma.com/design/tZ8EVnpyiGMQbgx6pHSZ98/Souli",
      },
    ],
  },
];

const TITLE = ["Experience", "that", "shipped."];

/* ───────────── Icons ───────────── */
const Svg = ({ children, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);
const FolderIcon = (p) => <Svg {...p}><path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" /></Svg>;
const ImageIcon = (p) => <Svg {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21" /></Svg>;
const ArrowIcon = (p) => <Svg {...p}><path d="M7 17 17 7" /><path d="M8 7h9v9" /></Svg>;
const ArrowRight = (p) => <Svg {...p}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></Svg>;

/* ───────────── Card shell: reveal on scroll + slight tilt + cursor light ───────────── */
function Card({ className = "", index = 0, tilt = 5, children }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onMove = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--ry", `${(x - 0.5) * tilt}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * tilt}deg`);
  };
  const onLeave = () => {
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  };

  return (
    <article
      ref={ref}
      className={`ex-card ${className}${inView ? " is-in" : ""}`}
      style={{ "--i": index }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </article>
  );
}

/* ───────────── Project row: own cursor light, preview zoom ───────────── */
function Project({ p, n }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--px", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--py", `${e.clientY - r.top}px`);
  };
  const Tag = p.link ? "a" : "div";
  const linkProps = p.link ? { href: p.link, target: "_blank", rel: "noreferrer" } : {};

  return (
    <Tag ref={ref} className="ex-proj" onPointerMove={onMove} style={{ "--n": n }} {...linkProps}>
      <div className="ex-proj__media">
        {p.image ? (
          <img src={p.image} alt={`${p.title} preview`} loading="lazy" />
        ) : (
          <div className="ex-proj__ph">
            <ImageIcon size={30} />
            <span>Project preview</span>
          </div>
        )}
        <span className="ex-proj__go" aria-hidden="true"><ArrowIcon size={18} /></span>
      </div>
      <h4 className="ex-proj__title">
        <span className="ex-proj__no">{String(n).padStart(2, "0")}</span>
        {p.title}
      </h4>
      <p className="ex-proj__desc">{p.desc}</p>
      <ul className="ex-proj__tags">
        {p.tags.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </Tag>
  );
}

/* ───────────── Experience ───────────── */
export default function Experience() {
  const [active, setActive] = useState(0);
  const exp = EXPERIENCES[active];

  return (
    <section id="experience" className="experience">
      <div className="experience__inner">
        <header className="experience__head">
          <div>
            <span className="experience__eyebrow"><b>03</b> Professional journey</span>
            <h2>
              {TITLE.map((w, i) => (
                <span key={i}><span className="w">{w}</span>{i < TITLE.length - 1 ? " " : ""}</span>
              ))}
            </h2>
          </div>

          {EXPERIENCES.length > 1 && (
            <div className="ex-switch" role="tablist" aria-label="Experiences">
              {EXPERIENCES.map((e, i) => (
                <button
                  key={e.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  className={i === active ? "is-on" : ""}
                  onClick={() => setActive(i)}
                >
                  {e.company}
                </button>
              ))}
            </div>
          )}
        </header>

        <div className="ex-grid" key={exp.id}>
          {/* ── left: company ── */}
          <Card className="ex-card--co" index={0} tilt={4}>
            <div className="ex-co__logo" aria-hidden="true"><span>{exp.short}</span></div>
            <h3>{exp.company}</h3>
            <p className="ex-co__role">{exp.role}</p>

            <hr />

            <span className="ex-badge"><i />{exp.type}</span>

            <dl className="ex-facts">
              <div>
                <dt>Duration</dt>
                <dd>{exp.duration}</dd>
              </div>
              <div>
                <dt>Department</dt>
                <dd>{exp.department}</dd>
              </div>
            </dl>

            <hr />

            <h5 className="ex-label">Tools &amp; Skills</h5>
            <ul className="ex-chips">
              {exp.tools.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </Card>

          {/* ── right: projects ── */}
          <Card className="ex-card--proj" index={1} tilt={3}>
            <div className="ex-proj-head">
              <div>
                <h3>Projects &amp; Contributions</h3>
                <p>Selected work during this internship</p>
              </div>
              <span className="ex-proj-head__icon"><FolderIcon size={22} /></span>
            </div>

            <div className="ex-projs">
              {exp.projects.map((p, i) => <Project key={i} p={p} n={i + 1} />)}
            </div>
          </Card>
        </div>

        <p className="ex-foot" aria-label="Experience, impact, projects">
          <span>Experience</span><ArrowRight size={14} />
          <span>Impact</span><ArrowRight size={14} />
          <span>Projects</span>
        </p>
      </div>
    </section>
  );
}