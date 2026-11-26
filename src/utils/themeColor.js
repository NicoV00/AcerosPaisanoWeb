// Actualiza el <meta name="theme-color"> para que la UI de Safari iOS
// (status bar / barras del navegador) acompañe el color de la superficie visible.
export function setThemeColor(color) {
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "theme-color");
    document.head.appendChild(meta);
  }
  // Browser chrome expects a resolved color, not a CSS custom property.
  const token = /^var\((--[\w-]+)\)$/.exec(color);
  const resolved = token
    ? getComputedStyle(document.documentElement).getPropertyValue(token[1]).trim()
    : color;
  if (resolved) meta.setAttribute("content", resolved);
}
