import { useLayoutEffect } from "react";
import { SendIcon } from "./Icons.jsx";
import { MAX_LENGTH, PLACEHOLDER } from "./chatConfig";

export default function ChatInput({ value, onChange, onSend, pending, inputRef }) {
  const canSend = value.trim().length > 0 && !pending;

  // auto-grow up to ~4 lines
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [value, inputRef]);

  const onKeyDown = (e) => {
    // Enter sends, Shift+Enter inserts a new line (ignore Enter while an IME is composing)
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <form className="aic-input" onSubmit={(e) => { e.preventDefault(); if (canSend) onSend(); }}>
      <textarea
        ref={inputRef}
        rows={1}
        value={value}
        maxLength={MAX_LENGTH}
        placeholder={PLACEHOLDER}
        aria-label="Message to DG's AI"
        data-lenis-prevent
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <button type="submit" className="aic-input__send" disabled={!canSend} aria-label="Send message">
        <SendIcon size={18} />
      </button>
    </form>
  );
}