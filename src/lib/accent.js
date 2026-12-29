export const DEFAULT_ACCENT = "#4f46e5";

/** Curated preset swatches shown alongside the free-pick color input. */
export const ACCENT_PRESETS = [
  { name: "Indigo", value: "#4f46e5" },
  { name: "Blue", value: "#2563eb" },
  { name: "Teal", value: "#0d9488" },
  { name: "Emerald", value: "#059669" },
  { name: "Amber", value: "#d97706" },
  { name: "Violet", value: "#7c3aed" },
  { name: "Zinc", value: "#3f3f46" },
];

export function isValidHexColor(value) {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

/** Lightens (positive percent) or darkens (negative) a hex color. */
function shadeColor(hex, percent) {
  const num = parseInt(hex.slice(1), 16);
  const amt = Math.round(2.55 * percent);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((num >> 16) + amt);
  const g = clamp(((num >> 8) & 0x00ff) + amt);
  const b = clamp((num & 0x0000ff) + amt);
  return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`;
}

/** Builds a data-URL SVG favicon (the app's calendar+check mark) tinted to the given accent. */
export function buildFaviconDataUrl(accent) {
  const base = isValidHexColor(accent) ? accent : DEFAULT_ACCENT;
  const dark = shadeColor(base, -25);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">` +
    `<rect x="2" y="2" width="60" height="60" rx="16" fill="${base}"/>` +
    `<rect x="20" y="10" width="4" height="8" rx="2" fill="#fff" opacity="0.9"/>` +
    `<rect x="40" y="10" width="4" height="8" rx="2" fill="#fff" opacity="0.9"/>` +
    `<rect x="13" y="16" width="38" height="36" rx="6" fill="#fff"/>` +
    `<rect x="13" y="24" width="38" height="3" fill="#e0e7ff"/>` +
    `<path d="M21 37.5 L29 45 L44 28" fill="none" stroke="${dark}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
