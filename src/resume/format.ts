// Utilidades de formato seguras para generar HTML a partir de datos del usuario.
import { CV_STRINGS } from "./i18n";
import type { CvLanguage, DateFormat } from "./types";

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escapa texto para HTML (contenido y atributos). */
export function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
}

/**
 * Normaliza un enlace introducido por el usuario. Solo permite http(s),
 * mailto y tel; si no tiene protocolo se asume https.
 */
export function safeUrl(raw: string, kind: "web" | "email" | "phone" = "web"): string | null {
  const v = raw.trim();
  if (!v) return null;
  if (kind === "email") return /^[^\s@<>"']+@[^\s@<>"']+$/.test(v) ? `mailto:${v}` : null;
  if (kind === "phone") {
    const digits = v.replace(/[^\d+]/g, "");
    return digits.length >= 5 ? `tel:${digits}` : null;
  }
  if (/^(https?:)?\/\//i.test(v)) return v.startsWith("//") ? `https:${v}` : v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return null; // otros protocolos (javascript:, data:...) no se permiten
  return `https://${v}`;
}

/** Quita el protocolo para mostrar enlaces de forma limpia. */
export function displayUrl(raw: string): string {
  return raw.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

function inline(text: string): string {
  let out = esc(text);
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, "$1<em>$2</em>");
  out = out.replace(/(^|[^_\w])_(?!\s)(.+?)_(?!\w)/g, "$1<em>$2</em>");
  return out;
}

/**
 * Texto enriquecido ligero:
 *  - líneas que empiezan por "- ", "• " o "* " → viñetas
 *  - **negrita**, *cursiva*
 *  - línea en blanco → nuevo párrafo
 */
export function richText(src: string): string {
  const lines = src.replace(/\r/g, "").split("\n");
  const html: string[] = [];
  let list: string[] = [];
  let para: string[] = [];
  const flushList = () => {
    if (list.length) html.push(`<ul>${list.map((l) => `<li>${l}</li>`).join("")}</ul>`);
    list = [];
  };
  const flushPara = () => {
    if (para.length) html.push(`<p>${para.join("<br>")}</p>`);
    para = [];
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    const bullet = /^\s*(?:[-•*]|\d+[.)])\s+(.*)$/.exec(line);
    if (bullet) {
      flushPara();
      list.push(inline(bullet[1]));
    } else if (!line.trim()) {
      flushList();
      flushPara();
    } else {
      flushList();
      para.push(inline(line.trim()));
    }
  }
  flushList();
  flushPara();
  return html.join("");
}

export function formatDate(value: string, fmt: DateFormat, lang: CvLanguage): string {
  if (!value) return "";
  const [y, m] = value.split("-");
  const month = m ? Number(m) - 1 : -1;
  const t = CV_STRINGS[lang];
  if (fmt === "year" || month < 0) return y;
  if (fmt === "numeric") return `${m}/${y}`;
  if (fmt === "long") return `${t.monthsLong[month]} ${y}`;
  return `${t.monthsShort[month]} ${y}`;
}

export function formatRange(
  start: string,
  end: string,
  current: boolean,
  fmt: DateFormat,
  lang: CvLanguage,
): string {
  const s = formatDate(start, fmt, lang);
  const e = current ? CV_STRINGS[lang].present : formatDate(end, fmt, lang);
  if (s && e) return s === e ? s : `${s} – ${e}`;
  return s || e;
}

/** Color de texto legible (blanco o casi negro) sobre un fondo dado. */
export function contrastText(hex: string): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.45 ? "#1a1a1a" : "#ffffff";
}

/** Mezcla un color con blanco (amount 0..1 = cantidad de color). */
export function tint(hex: string, amount: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(255 - (255 - c) * amount);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** Oscurece un color (amount 0..1). */
export function shade(hex: string, amount: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(c * (1 - amount));
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
