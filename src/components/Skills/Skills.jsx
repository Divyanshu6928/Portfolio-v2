import { useEffect, useRef, useState } from "react";
import { ICONS } from "./skillicons.js";
import "./skills.scss";

/* ───────────── Data ───────────── */
const SKILLS = [
  {
    id: "dev",
    title: "Development & Engineering",
    groups: [
      {
        label: "Frontend Development",
        items: [
          ["React.js", "react"], ["Next.js", "next"], ["TypeScript", "ts"], ["Tailwind CSS", "tailwind"],
          ["SCSS / CSS", "sass"], ["Redux Toolkit", "redux"], ["Framer Motion", "framer"], ["GSAP", "gsap"],
          ["Three.js", "three"], ["WebGL", "webgl"], ["Responsive Web Development", "responsive"],
        ],
      },
      {
        label: "Backend Development",
        items: [
          ["Node.js", "node"], ["Express.js", "express"], ["NestJS", "nest"], ["Flask", "flask"],
          ["FastAPI", "fastapi"], ["REST API Development", "rest"], ["WebSockets / Socket.IO", "socketio"],
          ["Authentication & Authorization (JWT)", "jwt"], ["Prisma ORM", "prisma"],
        ],
      },
    ],
  },
  {
    id: "ai",
    title: "AI & Machine Learning",
    groups: [
      {
        label: "Generative AI",
        items: [
          ["Generative AI (GenAI)", "genai"], ["Large Language Models (LLMs)", "llm"], ["AI Model Integration", "integrate"],
          ["Prompt Engineering", "prompt"], ["AI API Integration", "api"],
        ],
      },
      {
        label: "AI Engineering",
        items: [
          ["Agentic AI", "agent"], ["Retrieval-Augmented Generation (RAG)", "rag"], ["AI Agents & Workflows", "workflow"],
          ["Vector Databases", "vectordb"], ["Embeddings", "embed"], ["Pinecone", "pinecone"],
        ],
      },
    ],
  },
  {
    id: "design",
    title: "UI/UX & Design",
    groups: [
      { label: "Design Tools", items: [["Figma", "figma"], ["Framer", "framer"]] },
      {
        label: "Design Skills",
        items: [
          ["UI/UX Design", "uiux"], ["Web Design", "webdesign"], ["Mobile App Design", "mobile"], ["Wireframing", "wire"],
          ["Prototyping", "proto"], ["Responsive Design", "responsive"], ["Design Systems", "system"], ["Interaction Design", "interact"],
        ],
      },
    ],
  },
  {
    id: "lang",
    title: "Programming Languages",
    groups: [
      { label: null, items: [["JavaScript", "js"], ["TypeScript", "ts"], ["Python", "python"], ["Go", "go"], ["Java", "java"]] },
    ],
  },
  {
    id: "data",
    title: "Databases & Data Management",
    groups: [
      { label: "Relational Databases", items: [["PostgreSQL", "postgres"], ["MySQL", "mysql"], ["SQLite", "sqlite"]] },
      { label: "NoSQL & Caching", items: [["MongoDB", "mongo"], ["Redis", "redis"]] },
      { label: "Data Technologies", items: [["Prisma ORM", "prisma"], ["Pinecone Vector Database", "pinecone"], ["SQL", "sql"]] },
    ],
  },
  {
    id: "tools",
    title: "Developer Tools & DevOps",
    groups: [
      { label: "Development Tools", items: [["Git", "git"], ["GitHub", "github"], ["VS Code", "vscode"], ["Postman", "postman"]] },
      {
        label: "Deployment & Infrastructure",
        items: [["Docker", "docker"], ["GitHub Actions", "ghactions"], ["Vercel", "vercel"], ["Netlify", "netlify"], ["Render", "render"]],
      },
    ],
  },
];

const countOf = (cat) => cat.groups.reduce((n, g) => n + g.items.length, 0);
// unique names only (a few skills, like TypeScript and Prisma ORM, appear in two categories)
const TOTAL = new Set(SKILLS.flatMap((c) => c.groups.flatMap((g) => g.items.map(([label]) => label)))).size;

/* ───────────── Count-up (for the "20 skills" pill) ───────────── */
function useCountUp(target, active, duration = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); return; }
    let raf, start;
    const step = (t) => {
      start ??= t;
      const p = Math.min((t - start) / duration, 1);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, target, duration]);
  return v;
}

/* ───────────── Icon ───────────── */
function Logo({ name }) {
  const ic = ICONS[name];
  if (!ic) return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="currentColor" /></svg>;
  if (ic.p) return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={ic.p} /></svg>;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ic.s }}
    />
  );
}

/* ───────────── Tile: tilts toward the cursor, has its own light, rings when clicked ───────────── */
function Tile({ label, icon, t }) {
  const ref = useRef(null);
  const set = (o) => Object.entries(o).forEach(([k, v]) => ref.current.style.setProperty(k, v));

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    set({ "--px": `${x * 100}%`, "--py": `${y * 100}%`, "--try": `${(x - 0.5) * 12}deg`, "--trx": `${(0.5 - y) * 12}deg` });
  };
  const onLeave = () => set({ "--trx": "0deg", "--try": "0deg" });
  const onClick = () => {
    const el = ref.current;
    el.classList.remove("is-ping");
    void el.offsetWidth; // restart the animation
    el.classList.add("is-ping");
  };

  return (
    <li ref={ref} className="sk-tile" style={{ "--t": t }} onPointerMove={onMove} onPointerLeave={onLeave} onClick={onClick}>
      <span className="sk-tile__logo"><Logo name={icon} /></span>
      <span className="sk-tile__name">{label}</span>
    </li>
  );
}

/* ───────────── One accordion item ───────────── */
function Item({ cat, index, open, onToggle, onKey, headerRef }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // cursor-following light + rotating border
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    ref.current.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const shown = useCountUp(countOf(cat), inView);

  // the plus/minus button is pulled toward the cursor
  const pull = (e) => {
    const ic = e.currentTarget.querySelector(".sk-item__icon");
    const r = ic.getBoundingClientRect();
    ic.style.setProperty("--tx", `${Math.max(-10, Math.min(10, (e.clientX - (r.left + r.width / 2)) * 0.18))}px`);
    ic.style.setProperty("--ty", `${Math.max(-10, Math.min(10, (e.clientY - (r.top + r.height / 2)) * 0.18))}px`);
  };
  const release = (e) => {
    const ic = e.currentTarget.querySelector(".sk-item__icon");
    ic.style.setProperty("--tx", "0px");
    ic.style.setProperty("--ty", "0px");
  };

  let t = 0; // running tile index, for the stagger
  const num = String(index + 1).padStart(2, "0");

  return (
    <article
      ref={ref}
      className={`sk-item${open ? " is-open" : ""}${inView ? " is-in" : ""}`}
      style={{ "--i": index }}
      onPointerMove={onMove}
    >
      <h3 className="sk-item__title">
        <button
          ref={headerRef}
          type="button"
          className="sk-item__head"
          aria-expanded={open}
          aria-controls={`sk-panel-${cat.id}`}
          id={`sk-head-${cat.id}`}
          onClick={onToggle}
          onKeyDown={onKey}
          onPointerMove={pull}
          onPointerLeave={release}
        >
          <span className="sk-item__num">{num}</span>
          <span className="sk-item__name">{cat.title}</span>
          <span className="sk-item__count">{shown} skills</span>
          <span className="sk-item__icon" aria-hidden="true"><i /><i /></span>
        </button>
      </h3>

      <div className="sk-panel" id={`sk-panel-${cat.id}`} role="region" aria-labelledby={`sk-head-${cat.id}`}>
        <div className="sk-panel__inner">
          <div className="sk-panel__content">
            {cat.groups.map((g) => (
              <div key={g.label ?? "all"} className="sk-group">
                {g.label && <span className="sk-group__label">{g.label}</span>}
                <ul className="sk-grid">
                  {g.items.map(([label, icon]) => (
                    <Tile key={label} label={label} icon={icon} t={t++} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ───────────── Skills section ───────────── */
export default function Skills() {
  const [open, setOpen] = useState(0); // first one open; one at a time
  const heads = useRef([]);

  const onKey = (e, i) => {
    const n = SKILLS.length;
    const go = (j) => { e.preventDefault(); heads.current[(j + n) % n]?.focus(); };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(n - 1);
  };

  return (
    <section id="skills" className="skills" aria-labelledby="skills-title">
      <div className="skills__inner">
        <header className="skills__head">
          <span className="skills__eyebrow"><b>02</b> Skills</span>
          <h2 id="skills-title" aria-label="Skills & Tools">
            {["Skills", "&", "Tools"].map((w) => (
              <span key={w} className="w" aria-hidden="true">{w}&nbsp;</span>
            ))}
          </h2>
          <p className="skills__sub">
            <span>{TOTAL}</span> skills across <span>{SKILLS.length}</span> areas. Open a category to see what's inside.
          </p>
        </header>

        <div className="skills__list">
          {SKILLS.map((cat, i) => (
            <Item
              key={cat.id}
              cat={cat}
              index={i}
              open={open === i}
              onToggle={() => setOpen(open === i ? -1 : i)}
              onKey={(e) => onKey(e, i)}
              headerRef={(el) => (heads.current[i] = el)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}