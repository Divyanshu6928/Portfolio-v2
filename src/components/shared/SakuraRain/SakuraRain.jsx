
import { useEffect, useRef } from "react";
import "./sakuraRain.scss";

const SakuraRain = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    for (let i = 0; i < 8; i++) {
      const flower = document.createElement("span");

      flower.className = "sakura-flower";
      flower.textContent = "🌸";

      flower.style.left = `${Math.random() * 100}%`;
      flower.style.animationDuration = `${12 + Math.random() * 10}s`;
      flower.style.animationDelay = `${-Math.random() * 15}s`;
      flower.style.fontSize = `${16 + Math.random() * 12}px`;

      flower.style.setProperty(
        "--drift",
        `${Math.random() * 150 - 75}px`
      );

      container.appendChild(flower);
    }

    return () => {
      container.innerHTML = "";
    };
  }, []);

  return <div className="sakura-container" ref={containerRef} />;
};

export default SakuraRain;
