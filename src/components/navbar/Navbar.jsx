import "./navbar.scss";
import { useEffect, useState } from "react";
// import * from "../../../public/assets/resume.pdf"

const LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];


export default function Navbar({ resumeUrl = "../../../assets/Divyanshu's_FullStack_Resume.pdf" }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`site-nav${scrolled ? " site-nav--scrolled" : ""}`} aria-label="Main navigation">
      <a className="site-nav__brand" href="#home" aria-label="Back to home">
        <span className="site-nav__mark" aria-hidden="true">✳</span>
        <span className="site-nav__name">Divyanshu Gupta</span>
      </a>

      <div className="site-nav__links">
        {LINKS.map(({ label, href }) => (
          <a key={label} href={href}>{label}</a>
        ))}
      </div>

      <a className="resume-button" href={resumeUrl} download>
        <span>Download resume</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4v11" /><path d="m7 11 5 5 5-5" /><path d="M5 20h14" />
        </svg>
      </a>
    </nav>
  );
}