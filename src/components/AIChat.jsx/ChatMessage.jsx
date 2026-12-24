import Avatar from "./Avatar";
import { RetryIcon } from "./Icons.jsx";

/* ───── tiny, safe markdown: **bold**, `code`, bullet / numbered lists, paragraphs ─────
   Everything is rendered as React text nodes, so model output can never inject HTML. */
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  });
}

function renderText(text) {
  const blocks = [];
  let para = [];
  let list = null;

  const flushPara = () => { if (para.length) { blocks.push({ type: "p", lines: para }); para = []; } };

  text.replace(/\r/g, "").split("\n").forEach((raw) => {
    const line = raw.replace(/^#{1,6}\s+/, ""); // headings -> plain line
    const item = line.match(/^\s*([*\-•]|\d+[.)])\s+(.*)$/);

    if (item) {
      flushPara();
      const ordered = /\d/.test(item[1]);
      if (!list || list.ordered !== ordered) { list = { type: "list", ordered, items: [] }; blocks.push(list); }
      list.items.push(item[2]);
    } else if (!line.trim()) {
      flushPara();
      list = null;
    } else {
      list = null;
      para.push(line);
    }
  });
  flushPara();

  return blocks.map((b, i) => {
    if (b.type === "list") {
      const Tag = b.ordered ? "ol" : "ul";
      return <Tag key={i}>{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</Tag>;
    }
    return (
      <p key={i}>
        {b.lines.map((l, j) => (<span key={j}>{j > 0 && <br />}{inline(l)}</span>))}
      </p>
    );
  });
}

export default function ChatMessage({ message, onRetry }) {
  const { role, text, error, retryText } = message;
  const isUser = role === "user";

  return (
    <div className={`aic-msg aic-msg--${isUser ? "user" : "bot"}${error ? " is-error" : ""}`}>
      {!isUser && <Avatar size={28} className="aic-msg__face" />}
      <div className="aic-msg__bubble">
        {isUser ? <p>{text}</p> : renderText(text)}
        {error && retryText && (
          <button type="button" className="aic-msg__retry" onClick={() => onRetry(retryText)}>
            <RetryIcon size={14} /> Try again
          </button>
        )}
      </div>
    </div>
  );
}