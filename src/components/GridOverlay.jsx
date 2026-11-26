import { useEffect, useState } from "react";
import "./GridOverlay.css";

// Grilla de diseño: 12 columnas en escritorio (4 en mobile) dentro de los
// márgenes de la web (--gutter). Se muestra/oculta con Shift + G.
// Solo es una ayuda visual para revisar alineaciones; no afecta el layout.
export default function GridOverlay() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (!e.shiftKey || e.key.toLowerCase() !== "g" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      // no interferir si se está escribiendo en un campo
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      setVisible((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!visible) return null;

  return (
    <div className="grid-overlay" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className="grid-overlay__col" />
      ))}
    </div>
  );
}
