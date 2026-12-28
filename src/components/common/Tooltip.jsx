import { useRef, useState } from "react";
import { HelpCircle } from "lucide-react";

/**
 * Tooltip component — shows a help icon that reveals text on hover.
 * Uses fixed positioning so it never gets clipped by parent overflow.
 */
export function Tooltip({ text }) {
  const iconRef = useRef(null);
  const [style, setStyle] = useState({});
  const [visible, setVisible] = useState(false);

  function handleMouseEnter() {
    if (!iconRef.current) return;
    const rect = iconRef.current.getBoundingClientRect();
    setStyle({
      top: rect.top - 8 + "px",
      left: rect.left + rect.width / 2 + "px",
      transform: "translate(-50%, -100%)"
    });
    setVisible(true);
  }

  function handleMouseLeave() {
    setVisible(false);
  }

  return (
    <span
      className="tooltip-wrapper"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      ref={iconRef}
    >
      <HelpCircle size={14} className="tooltip-icon" />
      {visible && (
        <span className="tooltip-bubble" style={{ ...style, visibility: "visible", opacity: 1, color: "#ffffff", background: "#000000" }}>
          {text}
        </span>
      )}
    </span>
  );
}
