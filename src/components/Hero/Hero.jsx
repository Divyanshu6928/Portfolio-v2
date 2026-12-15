import GlimmerVale from "../GlimmerVale/GlimmerVale";
import Navbar from "../navbar/Navbar";
import ProfileCard from "../profileCard/ProfileCard";
import "./hero.scss";

// Same landscape, just calmer: fewer sparkles, bokeh and glints,
// and a slightly stronger vignette so the card and nav read clearly.
const CALM = {
  bokehCount: 28,
  glintCount: 5,
  midCount: 70,
  grassCount: 220,
  hotspotStrength: 50,
  glowStrength: 50,
  grain: 10,
  vignette: 35,
};

export default function Hero() {
  return (
    <header id="home" className="hero">
      <div className="hero__bg" aria-hidden="true">
        <GlimmerVale
          density={38}
          sparkle={28}
          speed={35}
          advanced={CALM}
          style={{ minWidth: 0, minHeight: 0 }}
        />
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <Navbar />

      <main className="hero__content">
        <ProfileCard />
      </main>
    </header>
  );
}