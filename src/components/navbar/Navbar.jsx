import "./navbar.scss";
import { useEffect, useState } from "react";

export default function Navbar({ resumeUrl = "../../../public/assets/resume.pdf" }) {

    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

  return (
    <nav className={`site-nav${scrolled ? " site-nav--scrolled" : ""}`}
      aria-label="Main navigation">
      <a className="site-nav__brand" href="#home" aria-label="Back to home">
        <span className="site-nav__mark" aria-hidden="true">✳</span>
        <span className="name-title">DG</span>
      </a>

      <div className="site-nav__links">
        
        <a href="#about">About</a>
        <a href="#skills">Skills</a>
        <a href="#experience">Experience</a>
        <a href="#contact">Contact</a>
      </div>

      <a className="resume-button" href={resumeUrl} download>
        Download resume <span aria-hidden="true"></span>
      </a>
    </nav>
  );
}