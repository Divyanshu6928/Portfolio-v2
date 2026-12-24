import { useEffect, useRef, useState } from "react";
import { TRACK, DEFAULT_VOLUME } from "./musicConfig";
import useAudioPlayer from "./useAudioPlayer";
import "./musicplayer.scss";

/* ───────────── Icons (inline, same style as the rest of the site) ───────────── */
const Svg = ({ children, size = 20, fill = "none", ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);
const SPEAKER = "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z";
const I = {
  music: (s) => <Svg size={s}><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></Svg>,
  play: (s) => <Svg size={s} fill="currentColor" strokeWidth="1.2"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" /></Svg>,
  pause: (s) => <Svg size={s} fill="currentColor" strokeWidth="1.2"><rect x="14" y="4" width="4.5" height="16" rx="1.2" /><rect x="5.5" y="4" width="4.5" height="16" rx="1.2" /></Svg>,
  down: (s) => <Svg size={s}><path d="m6 9 6 6 6-6" /></Svg>,
  retry: (s) => <Svg size={s}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></Svg>,
  loader: (s) => <Svg size={s}><path d="M21 12a9 9 0 1 1-6.219-8.56" /></Svg>,
  vol2: (s) => <Svg size={s}><path d={SPEAKER} /><path d="M16 9a5 5 0 0 1 0 6" /><path d="M19.364 18.364a9 9 0 0 0 0-12.728" /></Svg>,
  vol1: (s) => <Svg size={s}><path d={SPEAKER} /><path d="M16 9a5 5 0 0 1 0 6" /></Svg>,
  vol0: (s) => <Svg size={s}><path d={SPEAKER} /><path d="m22 9-6 6" /><path d="m16 9 6 6" /></Svg>,
};

const fmt = (t) => {
  if (!Number.isFinite(t) || t < 0) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

/* tiny equalizer: bars only move while `active` */
const Equalizer = ({ active, className = "" }) => (
  <span className={`mp-eq${active ? " is-on" : ""} ${className}`} aria-hidden="true">
    <i /><i /><i /><i />
  </span>
);

/* ───────────── Player ───────────── */
export default function MusicPlayer() {
  const player = useAudioPlayer(TRACK.src, { defaultVolume: DEFAULT_VOLUME });
  const { isPlaying, isLoading, hasError, canRetry, current, duration, volume, muted } = player;

  const [open, setOpen] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const fabRef = useRef(null);
  const playRef = useRef(null);

  const pct = duration ? Math.min(100, (current / duration) * 100) : 0;
  const shownVolume = muted ? 0 : volume;
  const volIcon = shownVolume === 0 ? I.vol0 : shownVolume < 0.5 ? I.vol1 : I.vol2;

  /* open / close, with sensible focus handling */
  const openPlayer = () => {
    setOpen(true);
    setTimeout(() => playRef.current?.focus({ preventScroll: true }), 80);
  };
  const closePlayer = () => {
    setOpen(false);
    setTimeout(() => fabRef.current?.focus({ preventScroll: true }), 80);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") closePlayer(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  /* while the visitor is dragging the progress bar, don't animate the fill */
  useEffect(() => {
    if (!dragging) return undefined;
    const stop = () => setDragging(false);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => { window.removeEventListener("pointerup", stop); window.removeEventListener("pointercancel", stop); };
  }, [dragging]);

  /* lift above the footer's bottom bar ("Back to top") so it never covers it */
  useEffect(() => {
    const bar = document.querySelector(".ft-bar");
    if (!bar || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setLifted(e.isIntersecting), { threshold: 0 });
    io.observe(bar);
    return () => io.disconnect();
  }, []);

  /* cursor light + rotating hairline border on the panel */
  const onPanelMove = (e) => {
    const el = panelRef.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const playLabel = hasError ? (canRetry ? "Try again" : "No song linked") : isPlaying ? "Pause" : "Play";

  return (
    <div
      ref={rootRef}
      className={`mp${open ? " is-open" : ""}${isPlaying ? " is-playing" : ""}${lifted ? " is-lifted" : ""}`}
    >
      {/* ── collapsed: small circular button ── */}
      <button
        ref={fabRef}
        type="button"
        className="mp__fab"
        onClick={openPlayer}
        aria-label={isPlaying ? "Open music player (playing)" : "Open music player"}
        aria-expanded={open}
        aria-controls="mp-panel"
      >
        <span className="mp__pulse" aria-hidden="true" />
        <span className="mp__fab-icon">{I.music(22)}</span>
        <Equalizer active={isPlaying} className="mp-eq--fab" />
      </button>

      {/* ── expanded: compact glass player ── */}
      <section
        id="mp-panel"
        ref={panelRef}
        className="mp__panel"
        role="region"
        aria-label="Music player"
        onPointerMove={onPanelMove}
      >
        {/* header */}
        <div className="mp-row mp-head" style={{ "--k": 0 }}>
          <div className={`mp-art${TRACK.cover ? "" : " mp-art--ph"}`}>
            {TRACK.cover ? <img src={TRACK.cover} alt={`${TRACK.title} artwork`} /> : I.music(24)}
          </div>

          <div className="mp-meta">
            <strong title={TRACK.title}>{TRACK.title}</strong>
            {hasError ? (
              <span className="mp-meta__err" role="status">{player.error}</span>
            ) : (
              <span title={TRACK.artist}>{TRACK.artist}</span>
            )}
          </div>

          <Equalizer active={isPlaying} className="mp-eq--panel" />

          <button type="button" className="mp-icon-btn" onClick={closePlayer} aria-label="Minimize music player">
            {I.down(18)}
          </button>
        </div>

        {/* progress */}
        <div className="mp-row mp-progress" style={{ "--k": 1 }}>
          <div className={`mp-bar${dragging ? " is-drag" : ""}`} style={{ "--p": `${pct}%` }}>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(current, duration || 0)}
              disabled={!duration || hasError}
              onChange={(e) => player.seek(parseFloat(e.target.value))}
              onPointerDown={() => setDragging(true)}
              aria-label="Seek"
              aria-valuetext={`${fmt(current)} of ${fmt(duration)}`}
            />
            <span className="mp-bar__track"><span className="mp-bar__fill" /><span className="mp-bar__thumb" /></span>
          </div>
          <div className="mp-times">
            <span>{fmt(current)}</span>
            <span>{duration ? fmt(duration) : "--:--"}</span>
          </div>
        </div>

        {/* controls */}
        <div className="mp-row mp-controls" style={{ "--k": 2 }}>
          <button
            ref={playRef}
            type="button"
            className={`mp-play${isPlaying ? " is-on" : ""}`}
            onClick={player.toggle}
            disabled={hasError && !canRetry}
            aria-label={playLabel}
          >
            <span className="mp-play__ic">
              {isLoading ? <span className="mp-spin">{I.loader(22)}</span> : hasError ? I.retry(21) : isPlaying ? I.pause(22) : I.play(22)}
            </span>
          </button>

          <div className="mp-vol">
            <button type="button" className="mp-icon-btn" onClick={player.toggleMute} aria-label={shownVolume === 0 ? "Unmute" : "Mute"}>
              {volIcon(19)}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={shownVolume}
              style={{ "--v": `${shownVolume * 100}%` }}
              onChange={(e) => player.setVolume(parseFloat(e.target.value))}
              aria-label="Volume"
            />
          </div>
        </div>
      </section>
    </div>
  );
}