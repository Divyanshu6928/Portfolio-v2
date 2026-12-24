import { useEffect, useRef, useState } from "react";
import Avatar from "./Avatar";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import { CloseIcon } from "./Icons.jsx";
import { NAME, SUBTITLE, WELCOME, SUGGESTIONS } from "./chatConfig";

export default function ChatWindow({ open, messages, pending, onSend, onRetry, onClose }) {
  const [draft, setDraft] = useState("");
  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);

  const hasUserMessage = messages.some((m) => m.role === "user");

  // focus the input when the window opens
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 350);
    return () => clearTimeout(t);
  }, [open]);

  // Escape closes
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // keep the newest message in view
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, pending, open]);

  const submit = () => {
    const text = draft.trim();
    if (!text || pending) return;
    setDraft("");
    onSend(text);
  };

  const onMove = (e) => {
    const el = panelRef.current;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section
      id="aic-window"
      ref={panelRef}
      className="aic__window"
      role="dialog"
      aria-label={NAME}
      aria-hidden={!open}
      onPointerMove={onMove}
    >
      <header className="aic-head">
        <span className="aic-head__face">
          <Avatar size={42} />
          <i className="aic-online" title="Online" />
        </span>
        <div className="aic-head__text">
          <strong>{NAME}</strong>
          <span><i className="aic-online aic-online--inline" aria-hidden="true" />{SUBTITLE}</span>
        </div>
        <button type="button" className="aic-icon-btn" onClick={onClose} aria-label="Close chat">
          <CloseIcon size={18} />
        </button>
      </header>

      <div className="aic-body" ref={bodyRef} role="log" aria-live="polite" aria-label="Conversation" data-lenis-prevent>
        {/* welcome (always first, not sent to the backend) */}
        <div className="aic-msg aic-msg--bot aic-msg--welcome">
          <Avatar size={28} className="aic-msg__face" />
          <div className="aic-msg__bubble">
            {WELCOME.split("\n").map((l, i) => <p key={i}>{l}</p>)}
          </div>
        </div>

        {!hasUserMessage && (
          <div className="aic-chips" role="group" aria-label="Suggested questions">
            {SUGGESTIONS.map((s, i) => (
              <button key={s} type="button" style={{ "--k": i }} disabled={pending} onClick={() => onSend(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((m) => <ChatMessage key={m.id} message={m} onRetry={onRetry} />)}

        {pending && (
          <div className="aic-msg aic-msg--bot" role="status" aria-label="DG's AI is typing">
            <Avatar size={28} className="aic-msg__face" />
            <div className="aic-msg__bubble aic-typing" aria-hidden="true"><i /><i /><i /></div>
          </div>
        )}
      </div>

      <ChatInput value={draft} onChange={setDraft} onSend={submit} pending={pending} inputRef={inputRef} />
    </section>
  );
}