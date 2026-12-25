import { useEffect, useRef } from "react";
import "./globalbackground.scss";

/**
 * One fixed background for the whole page: black, purple/blue glows and the
 * cursor-reactive dot grid. Sections (About, Skills, ...) are transparent and sit
 * on top of it, so there is no per-section background to break or leave a seam.
 *
 * On phones (<= 768px wide) it is just a plain solid color: no dots, no glows, and the
 * canvas isn't even running, which also saves battery.
 *
 * Mount it once, first, in your App:
 *   <GlobalBackground />
 *   <Hero /> <About /> <Skills /> ...
 */
// keep in sync with the media query in globalbackground.scss
const PHONE_QUERY = "(max-width: 768px)";

export default function GlobalBackground() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const GAP = 34, BASE = 1.3, REACH = 170;
    const target = { x: -9999, y: -9999 };   // where the pointer is
    const mouse = { x: -9999, y: -9999 };    // eased position the dots react to
    let strength = 0, strengthTarget = 0;    // fades the effect in/out when the pointer enters/leaves
    const ripples = [];
    let w = 0, h = 0, raf = 0, dirty = true;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty = true;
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
          const near = Math.max(0, 1 - d / REACH) * strength;
          let s = near * near;
          if (near > 0) { x += (dx / d) * s * 10; y += (dy / d) * s * 10; } // dots are pushed away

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

    // draw only while something is moving, so an idle page costs nothing
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      mouse.x += (target.x - mouse.x) * 0.22;
      mouse.y += (target.y - mouse.y) * 0.22;
      strength += (strengthTarget - strength) * 0.12;
      const moving = Math.abs(target.x - mouse.x) > 0.3 || Math.abs(target.y - mouse.y) > 0.3 || Math.abs(strengthTarget - strength) > 0.004;
      if (dirty || moving || ripples.length) { draw(now); dirty = false; }
    };

    // scroll drifts the glows at different speeds (parallax)
    const onScroll = () => root.style.setProperty("--scroll", String(window.scrollY));

    const onMove = (e) => { target.x = e.clientX; target.y = e.clientY; strengthTarget = 1; if (mouse.x < -999) { mouse.x = target.x; mouse.y = target.y; } };
    const onLeave = () => { strengthTarget = 0; };
    const onDown = (e) => { ripples.push({ x: e.clientX, y: e.clientY, t: performance.now() }); };

    let running = false;

    const start = () => {
      if (running) return;
      running = true;
      resize();
      onScroll();
      window.addEventListener("resize", resize);
      window.addEventListener("scroll", onScroll, { passive: true });
      if (!reduce) {
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onDown, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        raf = requestAnimationFrame(loop);
      }
    };

    const stop = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      ctx.clearRect(0, 0, w, h);
      ripples.length = 0;
    };

    // phones get the plain color; tablets / desktops get the full background
    const phone = window.matchMedia(PHONE_QUERY);
    const sync = () => (phone.matches ? stop() : start());
    sync();
    phone.addEventListener("change", sync);

    return () => {
      phone.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return (
    <div ref={rootRef} className="gbg" aria-hidden="true">
      <div className="gbg__glow gbg__glow--a" />
      <div className="gbg__glow gbg__glow--b" />
      <div className="gbg__glow gbg__glow--c" />
      <canvas ref={canvasRef} className="gbg__dots" />
    </div>
  );
}