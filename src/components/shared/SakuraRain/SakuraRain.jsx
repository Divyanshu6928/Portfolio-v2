
import "./SakuraRain.scss";

const particles = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  delay: `${(i * 1.7) % 12}s`,
  duration: `${14 + (i * 3) % 12}s`,
  size: `${8 + (i * 3) % 7}px`,
  drift: `${(i % 2 ? 1 : -1) * (20 + i % 40)}px`,
  type: "flower",
  color: ["#F4A7C5", "#D8C5FF", "#FFFFFF"][i % 3],
}));

function Flower({ color }) {
  return (
    <svg viewBox="0 0 40 40" width="100%" height="100%">
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse
          key={i}
          cx="20"
          cy="10"
          rx="6"
          ry="10"
          fill={color}
          transform={`rotate(${i * 72} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="4" fill="#FFE6A0" />
    </svg>
  );
}

export default function SakuraRain() {
  return (
    <div className="sakura-container">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className={`sakura-particle ${particle.type}`}
          style={{
            "--left": particle.left,
            "--delay": particle.delay,
            "--duration": particle.duration,
            "--size": particle.size,
            "--drift": particle.drift,
            "--color": particle.color,
          }}
        >
          {particle.type === "flower" && (
            <Flower color={particle.color} />
          )}
        </span>
      ))}
    </div>
  );
}
