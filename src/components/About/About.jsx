import { useEffect, useRef, useState } from "react";
import "./about.scss";

/* ───────────── Dummy data (swap with your own) ───────────── */
const PROFILE = {
  name: "Divyanshu",
  location: "India",
  timeZone: "Asia/Kolkata",
  image:
    "https://ik.imagekit.io/ozdackfq4/image.png?updatedAt=1797349493274",
  headline: "I turn ideas into interfaces people remember.",
};

const TITLE = "Hi, I'm Divyanshu. I build for the web.";

const FACTS = [
  "I once spent three hours debugging a layout. It was a missing semicolon.",
  "My first website was a fan page. It had a visitor counter and a lot of confetti.",
  "I name my git branches after snacks. Currently on feat/samosa.",
  "I can't ship a button without at least one hover animation.",
];

const STACK = [
  { label: "Languages", items: ["TypeScript", "JavaScript", "Python", "Go", "Java"] },
  { label: "Frontend", items: ["React", "Next.js", "Tailwind CSS", "SCSS", "Framer Motion", "GSAP", "Three.js", "WebGL"] },
  { label: "Backend", items: ["Node.js", "Express.js", "NestJS", "Prisma ORM", "WebSockets", "Zod"] },
  { label: "Data", items: ["PostgreSQL", "MongoDB", "Redis", "MySQL"] },
  { label: "Design", items: ["Figma", "Framer", "After Effects"] },
  { label: "Tools", items: ["Git", "Docker", "GitHub Actions", "Vercel", "VS Code"] },
];

const INTERESTS = [
  { id: "photo", emoji: "📸", label: "Photography", blurb: "Chasing golden-hour light. It taught me composition." },
  { id: "coffee", emoji: "☕", label: "Coffee", blurb: "Pour-over nerd. Ask me about my grind size." },
  { id: "chess", emoji: "♟️", label: "Chess", blurb: "Rated 1400 and humble about it. I love an endgame." },
  { id: "travel", emoji: "✈️", label: "Travel", blurb: "Twenty-two cities and one very full camera roll." },
];

/* ───────────── Hooks ───────────── */
function useClock(timeZone) {
  const fmt = () =>
    new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return t;
}

/* ───────────── Black background: a dot grid that reacts to the cursor ─────────────
   Dots swell and turn lime near the pointer, get pushed slightly away from it,
   and a click sends a ripple through the grid. Flat colours only. */
function DotField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const GAP = 34, BASE = 1.3, REACH = 170;
    const mouse = { x: -9999, y: -9999 };
    const ripples = [];
    let w = 0, h = 0, raf = 0, visible = true;

    const resize = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) draw(performance.now());
    };

    const draw = (now) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t > 1500) ripples.splice(i, 1);

      const cols = Math.ceil(w / GAP) + 1, rows = Math.ceil(h / GAP) + 1;
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          let x = gx * GAP + GAP / 2, y = gy * GAP + GAP / 2;

          const dx = x - mouse.x, dy = y - mouse.y;
          const d = Math.hypot(dx, dy) || 1;
          const near = Math.max(0, 1 - d / REACH);
          let s = near * near;
          if (near > 0) { x += (dx / d) * s * 10; y += (dy / d) * s * 10; } // push away

          for (const rp of ripples) {
            const age = (now - rp.t) / 1500;
            const rd = Math.hypot(x - rp.x, y - rp.y);
            const band = 1 - Math.abs(rd - age * 900) / 60;
            if (band > 0) s = Math.max(s, band * (1 - age));
          }

          ctx.beginPath();
          ctx.arc(x, y, BASE + s * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = s > 0.02 ? `rgba(238, 232, 255, ${0.3 + 0.7 * s})` : "rgba(255, 255, 255, 0.16)";
          ctx.fill();
        }
      }
    };

    const loop = (now) => {
      if (visible) draw(now);
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    if (reduce) return () => ro.disconnect();

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(host);

    const rel = (e) => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const move = (e) => { [mouse.x, mouse.y] = rel(e); };
    const leave = () => { mouse.x = mouse.y = -9999; };
    const down = (e) => { const [x, y] = rel(e); ripples.push({ x, y, t: performance.now() }); };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", down);

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", down);
    };
  }, []);

  return <canvas ref={ref} className="about__dots" aria-hidden="true" />;
}

/* ───────────── Card shell: reveal on scroll + slight tilt ───────────── */
function BentoCard({ className = "", index = 0, children }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } },
      { threshold: 0.12 }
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
    el.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
  };
  const onLeave = () => {
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  };

  return (
    <article
      ref={ref}
      className={`card ${className}${inView ? " is-in" : ""}`}
      style={{ "--i": index }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      {children}
    </article>
  );
}

/* ───────────── About ───────────── */
export default function About() {
  const time = useClock(PROFILE.timeZone);
  const [fact, setFact] = useState(0);
  const [spin, setSpin] = useState(0);
  const [interest, setInterest] = useState(0);

  const nextFact = () => { setFact((f) => (f + 1) % FACTS.length); setSpin((s) => s + 1); };

  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <DotField />

      <div className="about__inner">
        <header className="about__head">
          <span className="about__eyebrow"><b>01</b> About</span>
          <h2 id="about-title" aria-label={TITLE}>
            {TITLE.split(" ").map((w, i) => (
              <span key={i} className="w" aria-hidden="true">{w}&nbsp;</span>
            ))}
          </h2>
        </header>

        <div className="bento">
          {/* ── Story ── */}
          <BentoCard className="card--story" index={0}>
            <div className="story__photo">
              <img src={PROFILE.image} alt={PROFILE.name} />
              <span className="pill pill--loc"><i />{PROFILE.location}</span>
              <span className="pill pill--time">{time} IST</span>
            </div>

            <div className="story__body">
              <span className="eyebrow">Hello <span className="wave" aria-hidden="true">👋</span></span>
              <h3>{PROFILE.headline}</h3>
              <p>
                I'm a <mark>frontend developer</mark> who sweats the small things: motion, spacing and the
                feel of a click. I like building <mark>fast</mark>, <mark>accessible</mark> products that
                still feel a little bit magical.
              </p>

              <button type="button" className="fact" onClick={nextFact} aria-live="polite">
                <span className="fact__top">
                  <span>Fun fact</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: `rotate(${spin * 180}deg)` }}>
                    <path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" />
                  </svg>
                </span>
                <span key={fact} className="fact__text">{FACTS[fact]}</span>
              </button>
            </div>
          </BentoCard>

          {/* ── Tech stack ── */}
          <BentoCard className="card--stack" index={1}>
            <h3>Tech stack</h3>
            <div className="stack">
              {STACK.map((g, r) => (
                <div key={g.label} className="stack__row" style={{ "--r": r }}>
                  <span className="stack__label">{g.label}</span>
                  <ul>
                    {g.items.map((t) => (
                      <li key={t}><span className="tech">{t}</span></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </BentoCard>

          {/* ── Beyond code ── */}
          <BentoCard className="card--fun" index={2}>
            <h3>When I'm not coding</h3>
            <div className="chips" role="tablist" aria-label="Interests">
              {INTERESTS.map((it, i) => (
                <button
                  key={it.id}
                  type="button"
                  role="tab"
                  aria-selected={interest === i}
                  className={`chip${interest === i ? " is-on" : ""}`}
                  onClick={() => setInterest(i)}
                >
                  <span className="chip__emoji" aria-hidden="true">{it.emoji}</span>
                  {it.label}
                </button>
              ))}
            </div>
            <p key={interest} className="fun__blurb">{INTERESTS[interest].blurb}</p>
          </BentoCard>
        </div>
      </div>
    </section>
  );
}