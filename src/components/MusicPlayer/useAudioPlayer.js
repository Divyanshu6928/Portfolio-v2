import { useCallback, useEffect, useRef, useState } from "react";

/**
 * All audio logic lives here; the UI only reads state and calls actions.
 * - never autoplays: playback starts only when toggle() is called from a click
 * - status: "idle" | "loading" | "playing" | "paused" | "error"
 */
const VOL_KEY = "dg-music-volume";

const readVolume = (fallback) => {
  try {
    const v = parseFloat(localStorage.getItem(VOL_KEY));
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;
  } catch {
    return fallback;
  }
};
const saveVolume = (v) => {
  try { localStorage.setItem(VOL_KEY, String(v)); } catch { /* private mode etc. */ }
};

const errorText = (audio) => {
  const code = audio?.error?.code;
  if (code === 2) return "Network problem while loading the song.";
  if (code === 3) return "The audio file couldn't be decoded.";
  if (code === 4) return "This audio link can't be played.";
  return "Couldn't play the song.";
};

export default function useAudioPlayer(src, { defaultVolume = 0.7 } = {}) {
  const audioRef = useRef(null);
  const volumeRef = useRef(readVolume(defaultVolume));
  const mutedRef = useRef(false);

  const [status, setStatus] = useState(src ? "idle" : "error");
  const [error, setError] = useState(src ? "" : "No song linked yet.");
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(volumeRef.current);
  const [muted, setMutedState] = useState(false);

  // (re)create the audio element when the source changes
  useEffect(() => {
    setCurrent(0);
    setDuration(0);

    if (!src) {
      setStatus("error");
      setError("No song linked yet.");
      return undefined;
    }

    setStatus("idle");
    setError("");

    const audio = new Audio();
    audio.preload = "metadata"; // reads duration only; does not start playing
    audio.volume = volumeRef.current;
    audio.muted = mutedRef.current;
    audio.src = src;
    audioRef.current = audio;

    const on = (type, fn) => audio.addEventListener(type, fn);
    const syncDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);

    on("loadedmetadata", syncDuration);
    on("durationchange", syncDuration);
    on("timeupdate", () => setCurrent(audio.currentTime));
    on("waiting", () => setStatus((s) => (s === "playing" ? "loading" : s)));
    on("playing", () => { setError(""); setStatus("playing"); });
    on("pause", () => setStatus((s) => (s === "error" ? s : "paused")));
    on("ended", () => { audio.currentTime = 0; setCurrent(0); setStatus("paused"); });
    on("error", () => { setStatus("error"); setError(errorText(audio)); });

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, [src]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.error || status === "error") {
      audio.load(); // retry
    } else if (!audio.paused) {
      audio.pause();
      return;
    }

    setStatus("loading");
    audio.play().catch((e) => {
      if (e?.name === "AbortError") return; // interrupted by another pause/load: not a failure
      setStatus("error");
      setError(e?.name === "NotAllowedError" ? "Your browser blocked playback. Try again." : errorText(audio));
    });
  }, [status]);

  const seek = useCallback((t) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(t)) return;
    audio.currentTime = t;
    setCurrent(t);
  }, []);

  const applyVolume = (v, m) => {
    volumeRef.current = v;
    mutedRef.current = m;
    setVolumeState(v);
    setMutedState(m);
    if (audioRef.current) { audioRef.current.volume = v; audioRef.current.muted = m; }
  };

  const setVolume = useCallback((v) => {
    const value = Math.min(1, Math.max(0, v));
    applyVolume(value, value === 0);
    saveVolume(value);
  }, []);

  const toggleMute = useCallback(() => {
    if (mutedRef.current || volumeRef.current === 0) {
      const restore = volumeRef.current === 0 ? 0.5 : volumeRef.current;
      applyVolume(restore, false);
      saveVolume(restore);
    } else {
      applyVolume(volumeRef.current, true);
    }
  }, []);

  return {
    status,
    error,
    current,
    duration,
    volume,
    muted,
    isPlaying: status === "playing",
    isLoading: status === "loading",
    hasError: status === "error",
    canRetry: Boolean(src),
    toggle,
    seek,
    setVolume,
    toggleMute,
  };
}