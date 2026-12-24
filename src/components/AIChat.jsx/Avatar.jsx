import { useState } from "react";
import { AVATAR, NAME } from "./chatConfig";

/** The DG's AI face. Falls back to a "DG" monogram tile if the image can't load. */
export default function Avatar({ size = 40, className = "" }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`aic-avatar ${className}`} style={{ "--s": `${size}px` }}>
      {failed ? (
        <b aria-hidden="true">DG</b>
      ) : (
        <img src={AVATAR} alt={NAME} draggable="false" onError={() => setFailed(true)} />
      )}
    </span>
  );
}