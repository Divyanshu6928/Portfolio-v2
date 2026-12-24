import { useCallback, useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../../services/api"; // existing Axios service: no new client, no secrets here
import Avatar from "./Avatar";
import ChatWindow from "./ChatWindow";
import { TOOLTIP } from "./chatConfig";
import "./AIChat.scss";

/* The backend answers { success, userMessage, reply }. Depending on how sendChatMessage is
   written it returns either that object or the whole Axios response, so accept both. */
const pickReply = (res) => {
  const data = res && typeof res.data === "object" && res.data !== null ? res.data : res;
  return { ok: data?.success !== false, reply: typeof data?.reply === "string" ? data.reply : "", message: data?.message };
};

const friendlyError = (err) => {
  const status = err?.response?.status;
  const serverMessage = err?.response?.data?.message;
  if (status === 400 || status === 403) return { text: serverMessage || "I can't help with that one.", retry: false }; // guardrail replies
  if (status === 429) return { text: "I'm getting a lot of questions right now. Please try again in a moment.", retry: true };
  if (!err?.response) return { text: "I couldn't reach the server. Check your connection and try again.", retry: true };
  return { text: "Something went wrong on my side. Please try again.", retry: true };
};

/* Sits right beside the music player without touching it: reads the player's open / lifted
   state from its root element and moves out of its way (so the two never overlap). */
function useMusicPlayerOffset(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let observer;
    let waiter;
    let player;

    const apply = () => {
      if (!player) return;
      const open = player.classList.contains("is-open");
      const lifted = player.classList.contains("is-lifted");
      const panel = player.querySelector(".mp__panel");
      const panelHeight = open && panel ? panel.offsetHeight : 0;
      const lift = (lifted ? 92 : 0) + (open ? panelHeight + 12 : 0);
      root.style.setProperty("--aic-lift", `${lift}px`);
    };

    const attach = () => {
      player = document.querySelector(".mp");
      if (!player) return false;
      observer = new MutationObserver(apply);
      observer.observe(player, { attributes: true, attributeFilter: ["class"] });
      apply();
      return true;
    };

    if (!attach()) {
      // the player may mount a moment later
      waiter = new MutationObserver(() => { if (attach()) waiter.disconnect(); });
      waiter.observe(document.body, { childList: true, subtree: true });
    }

    window.addEventListener("resize", apply);
    return () => {
      observer?.disconnect();
      waiter?.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, [rootRef]);
}

export default function AIChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // history survives open / close
  const [pending, setPending] = useState(false);

  const rootRef = useRef(null);
  const fabRef = useRef(null);
  const pendingRef = useRef(false);
  const idRef = useRef(0);

  useMusicPlayerOffset(rootRef);

  const send = useCallback(async (raw, { retry = false } = {}) => {
    const text = (raw || "").trim();
    if (!text || pendingRef.current) return;

    pendingRef.current = true;
    setPending(true);
    setMessages((prev) => (retry ? prev.filter((m) => !m.error) : [...prev, { id: ++idRef.current, role: "user", text }]));

    try {
      const { ok, reply, message } = pickReply(await sendChatMessage(text));
      if (!ok || !reply.trim()) throw Object.assign(new Error(message || "Empty reply"), { response: { status: 500 } });
      setMessages((prev) => [...prev, { id: ++idRef.current, role: "assistant", text: reply }]);
    } catch (err) {
      const { text: errText, retry: canRetry } = friendlyError(err);
      setMessages((prev) => [...prev, { id: ++idRef.current, role: "assistant", text: errText, error: true, retryText: canRetry ? text : null }]);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }, []);

  const toggle = () => setOpen((o) => !o);
  const close = useCallback(() => {
    setOpen(false);
    // give focus back to the icon if it was inside the window
    if (document.activeElement && document.getElementById("aic-window")?.contains(document.activeElement)) {
      fabRef.current?.focus({ preventScroll: true });
    }
  }, []);

  return (
    <div ref={rootRef} className={`aic${open ? " is-open" : ""}${pending ? " is-pending" : ""}`}>
      <div className="aic__dock">
        <button
          ref={fabRef}
          type="button"
          className="aic__fab"
          onClick={toggle}
          aria-label={open ? "Close chat with DG's AI" : TOOLTIP}
          aria-expanded={open}
          aria-controls="aic-window"
        >
          <span className="aic__fab-glow" aria-hidden="true" />
          <Avatar size={58} className="aic__fab-face" />
          <i className="aic-online aic-online--fab" aria-hidden="true" />
        </button>
        <span className="aic__tip" role="tooltip">{TOOLTIP}</span>
      </div>

      <ChatWindow open={open} messages={messages} pending={pending} onSend={send} onRetry={(t) => send(t, { retry: true })} onClose={close} />
    </div>
  );
}