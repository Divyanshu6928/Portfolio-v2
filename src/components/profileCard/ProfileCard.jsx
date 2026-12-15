import { useEffect, useRef, useState } from "react";
import "./profilecard.scss";

const EMAIL = "divyanshu2003.dev@gmail.com";
const svg = { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", "aria-hidden": "true", focusable: "false" };

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/Divyanshu6928",
    symbol: (
      <svg {...svg} fill="currentColor">
        <path d="M12.001 2C6.47598 2 2.00098 6.475 2.00098 12C2.00098 16.425 4.86348 20.1625 8.83848 21.4875C9.33848 21.575 9.52598 21.275 9.52598 21.0125C9.52598 20.775 9.51348 19.9875 9.51348 19.15C7.00098 19.6125 6.35098 18.5375 6.15098 17.975C6.03848 17.6875 5.55098 16.8 5.12598 16.5625C4.77598 16.375 4.27598 15.9125 5.11348 15.9C5.90098 15.8875 6.46348 16.625 6.65098 16.925C7.55098 18.4375 8.98848 18.0125 9.56348 17.75C9.65098 17.1 9.91348 16.6625 10.201 16.4125C7.97598 16.1625 5.65098 15.3 5.65098 11.475C5.65098 10.3875 6.03848 9.4875 6.67598 8.7875C6.57598 8.5375 6.22598 7.5125 6.77598 6.1375C6.77598 6.1375 7.61348 5.875 9.52598 7.1625C10.326 6.9375 11.176 6.825 12.026 6.825C12.876 6.825 13.726 6.9375 14.526 7.1625C16.4385 5.8625 17.276 6.1375 17.276 6.1375C17.826 7.5125 17.476 8.5375 17.376 8.7875C18.0135 9.4875 18.401 10.375 18.401 11.475C18.401 15.3125 16.0635 16.1625 13.8385 16.4125C14.201 16.725 14.5135 17.325 14.5135 18.2625C14.5135 19.6 14.501 20.675 14.501 21.0125C14.501 21.275 14.6885 21.5875 15.1885 21.4875C19.259 20.1133 21.9999 16.2963 22.001 12C22.001 6.475 17.526 2 12.001 2Z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/divyanshuji/",
    symbol: (
      <svg {...svg} fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/divyanshu.priv/",
    symbol: (
      <svg {...svg} fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="18" cy="6" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "Email",
    href: `mailto:${EMAIL}`,
    copy: EMAIL,
    symbol: (
      <svg {...svg} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="m3.5 7.5 7.4 5.3a1.8 1.8 0 0 0 2.2 0l7.4-5.3" />
      </svg>
    ),
  },
];

function useTypewriter(words) {
  const [text, setText] = useState("");
  const key = words.join("|");
  useEffect(() => {
    if (!words.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setText(words[0]); return; }
    let w = 0, c = 0, erasing = false, t;
    const tick = () => {
      const word = words[w];
      if (!erasing) {
        setText(word.slice(0, ++c));
        if (c === word.length) { erasing = true; t = setTimeout(tick, 1800); return; }
        t = setTimeout(tick, 70);
      } else {
        setText(word.slice(0, --c));
        if (c === 0) { erasing = false; w = (w + 1) % words.length; t = setTimeout(tick, 350); return; }
        t = setTimeout(tick, 35);
      }
    };
    t = setTimeout(tick, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return text;
}

export default function ProfileCard({
  name = "Divyanshu Gupta",
  roles = ["Frontend Developer", "UI Craftsman", "Creative Coder"],
  intro = "I build fast, thoughtful interfaces with a focus on detail, motion and craft.",
  status = "Available for work",
  primaryCta = { label: "View my work", href: "#experience" },
  secondaryCta = { label: "Get in touch", href: "#contact" },
  image = "https://images.unsplash.com/photo-1649503116494-b07b8f561c21?q=80&w=1351&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
}) {
  const cardRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const typed = useTypewriter(roles);

  const setVars = (vars) => {
    const el = cardRef.current;
    if (el) Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
  };
  const onMove = (e) => {
    const r = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    setVars({ "--mx": `${x * 100}%`, "--my": `${y * 100}%`, "--ry": `${(x - 0.5) * 6}deg`, "--rx": `${(0.5 - y) * 6}deg` });
  };
  const onLeave = () => setVars({ "--rx": "0deg", "--ry": "0deg", "--mx": "50%", "--my": "0%" });

  const magnet = (e) => {
    const a = e.currentTarget, r = a.getBoundingClientRect();
    a.style.setProperty("--tx", `${(e.clientX - (r.left + r.width / 2)) * 0.3}px`);
    a.style.setProperty("--ty", `${(e.clientY - (r.top + r.height / 2)) * 0.3}px`);
  };
  const unmagnet = (e) => {
    e.currentTarget.style.setProperty("--tx", "0px");
    e.currentTarget.style.setProperty("--ty", "0px");
  };
  const onLink = (e, copy) => {
    if (!copy) return;
    e.preventDefault();
    navigator.clipboard?.writeText(copy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <section ref={cardRef} className="profile-card" aria-label="Introduction" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="profile-card__media">
        <div className="profile-card__avatar-wrap">
          {image ? (
            <img className="profile-card__avatar" src={image} alt={name} />
          ) : (
            <div className="profile-card__avatar profile-card__avatar--placeholder" aria-hidden="true" />
          )}
          {status && <span className="profile-card__pulse" aria-hidden="true" />}
        </div>
      </div>

      <div className="profile-card__content">
        {status && (
          <span className="profile-card__status"><i aria-hidden="true" />{status}</span>
        )}

        <h1 className="profile-card__name">{name}</h1>

        <p className="profile-card__role" aria-label={roles.join(", ")}>
          <span aria-hidden="true">{typed}</span>
          <b className="caret" aria-hidden="true" />
        </p>

        {intro && <p className="profile-card__intro">{intro}</p>}

        <div className="profile-card__actions">
          <a className="btn btn--primary" href={primaryCta.href}>
            <span>{primaryCta.label}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
            </svg>
          </a>
          <a className="btn btn--ghost" href={secondaryCta.href}>{secondaryCta.label}</a>

          <span className="profile-card__rule" aria-hidden="true" />

          <div className="profile-card__socials" aria-label="Social links">
            {socialLinks.map(({ label, symbol, href, copy }) => (
              <a
                key={label}
                href={href}
                aria-label={copy ? "Copy email address" : label}
                data-label={copy ? (copied ? "Copied ✓" : "Email") : label}
                className={copy && copied ? "is-done" : undefined}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                onPointerMove={magnet}
                onPointerLeave={unmagnet}
                onClick={(e) => onLink(e, copy)}
              >
                {symbol}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}