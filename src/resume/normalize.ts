// Normalización y saneamiento de datos del CV.
// Se aplica al guardar (servidor) y al cargar (cliente/servidor): garantiza la
// forma esperada, limita tamaños y valida valores que terminan en CSS
// (colores, fuentes, números), evitando inyecciones y errores de render.
import { DEFAULT_SETTINGS, uid } from "./defaults";
import { FONT_IDS } from "./fonts";
import { SECTION_TYPES } from "./sections";
import { TEMPLATE_IDS } from "./templates/meta";
import type {
  ExtraField,
  ResumeBasics,
  ResumeData,
  ResumeItem,
  ResumeSection,
  ResumeSettings,
  SectionType,
} from "./types";

const MAX_SECTIONS = 40;
const MAX_ITEMS = 100;
const MAX_EXTRA = 12;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

function str(v: unknown, max = 300): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}
function bool(v: unknown, def: boolean): boolean {
  return typeof v === "boolean" ? v : def;
}
function num(v: unknown, min: number, max: number, def: number): number {
  const n = typeof v === "number" ? v : Number.NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
}
function oneOf<T extends string>(v: unknown, list: readonly T[], def: T): T {
  return list.includes(v as T) ? (v as T) : def;
}
function dateStr(v: unknown): string {
  return typeof v === "string" && /^\d{4}(-(0[1-9]|1[0-2]))?$/.test(v) ? v : "";
}
function id(v: unknown): string {
  return typeof v === "string" && /^[\w-]{1,40}$/.test(v) ? v : uid();
}
export function isHexColor(v: unknown): v is string {
  return typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
}

function normalizeItem(v: unknown): ResumeItem {
  const o = isObj(v) ? v : {};
  return {
    id: id(o.id),
    visible: bool(o.visible, true),
    title: str(o.title),
    subtitle: str(o.subtitle),
    location: str(o.location, 120),
    startDate: dateStr(o.startDate),
    endDate: dateStr(o.endDate),
    current: bool(o.current, false),
    date: dateStr(o.date),
    url: str(o.url, 500),
    description: str(o.description, 8000),
    level: Math.round(num(o.level, 0, 5, 0)),
    levelLabel: str(o.levelLabel, 80),
    keywords: str(o.keywords, 500),
    email: str(o.email, 200),
    phone: str(o.phone, 60),
  };
}

function normalizeSection(v: unknown): ResumeSection | null {
  if (!isObj(v)) return null;
  const type = oneOf<SectionType>(v.type, SECTION_TYPES, "custom");
  const items = Array.isArray(v.items) ? v.items.slice(0, MAX_ITEMS).map(normalizeItem) : [];
  return {
    id: id(v.id),
    type,
    title: str(v.title, 80),
    visible: bool(v.visible, true),
    column: oneOf(v.column, ["main", "side"] as const, "main"),
    pageBreakBefore: bool(v.pageBreakBefore, false),
    items,
  };
}

function normalizeExtra(v: unknown): ExtraField | null {
  if (!isObj(v)) return null;
  return { id: id(v.id), label: str(v.label, 60), value: str(v.value, 200) };
}

function normalizeBasics(v: unknown): ResumeBasics {
  const o = isObj(v) ? v : {};
  return {
    firstName: str(o.firstName, 80),
    lastName: str(o.lastName, 120),
    headline: str(o.headline, 160),
    email: str(o.email, 200),
    phone: str(o.phone, 60),
    location: str(o.location, 120),
    website: str(o.website, 300),
    linkedin: str(o.linkedin, 300),
    github: str(o.github, 300),
    photoId: typeof o.photoId === "string" && /^[\w-]{1,40}$/.test(o.photoId) ? o.photoId : null,
    summary: str(o.summary, 6000),
    extra: Array.isArray(o.extra)
      ? o.extra.slice(0, MAX_EXTRA).map(normalizeExtra).filter((x): x is ExtraField => x !== null)
      : [],
  };
}

export function normalizeData(input: unknown): ResumeData {
  const o = isObj(input) ? input : {};
  const sections = Array.isArray(o.sections)
    ? o.sections
        .slice(0, MAX_SECTIONS)
        .map(normalizeSection)
        .filter((s): s is ResumeSection => s !== null)
    : [];
  // El perfil solo puede aparecer una vez
  let seenSummary = false;
  const unique = sections.filter((s) => {
    if (s.type !== "summary") return true;
    if (seenSummary) return false;
    seenSummary = true;
    return true;
  });
  return { version: 1, basics: normalizeBasics(o.basics), sections: unique };
}

export function normalizeSettings(input: unknown): ResumeSettings {
  const o = isObj(input) ? input : {};
  const d = DEFAULT_SETTINGS;
  const p = isObj(o.photo) ? o.photo : {};
  return {
    template: oneOf(o.template, TEMPLATE_IDS, d.template),
    accent: isHexColor(o.accent) ? o.accent.toLowerCase() : d.accent,
    headingFont: typeof o.headingFont === "string" && FONT_IDS.has(o.headingFont) ? o.headingFont : d.headingFont,
    bodyFont: typeof o.bodyFont === "string" && FONT_IDS.has(o.bodyFont) ? o.bodyFont : d.bodyFont,
    fontSize: num(o.fontSize, 8, 12.5, d.fontSize),
    lineHeight: num(o.lineHeight, 1.1, 1.9, d.lineHeight),
    spacing: num(o.spacing, 0.5, 1.8, d.spacing),
    margin: num(o.margin, 6, 28, d.margin),
    pageSize: oneOf(o.pageSize, ["A4", "Letter"] as const, d.pageSize),
    photo: {
      show: bool(p.show, d.photo.show),
      shape: oneOf(p.shape, ["circle", "rounded", "square"] as const, d.photo.shape),
      size: num(p.size, 20, 50, d.photo.size),
      grayscale: bool(p.grayscale, d.photo.grayscale),
      border: bool(p.border, d.photo.border),
    },
    dateFormat: oneOf(o.dateFormat, ["short", "long", "numeric", "year"] as const, d.dateFormat),
    language: oneOf(o.language, ["es", "en"] as const, d.language),
    skillStyle: oneOf(o.skillStyle, ["bars", "dots", "text", "tags"] as const, d.skillStyle),
    headingStyle: oneOf(o.headingStyle, ["line", "short", "bar", "plain"] as const, d.headingStyle),
    uppercaseHeadings: bool(o.uppercaseHeadings, d.uppercaseHeadings),
    showIcons: bool(o.showIcons, d.showIcons),
    sidebarPosition: oneOf(o.sidebarPosition, ["left", "right"] as const, d.sidebarPosition),
    personalDetails: oneOf(o.personalDetails, ["contact", "section"] as const, d.personalDetails),
    keepStyleOnTemplateChange: bool(o.keepStyleOnTemplateChange, d.keepStyleOnTemplateChange),
  };
}

/** Parsea JSON guardado en la base de datos de forma tolerante. */
export function parseJson(text: string | null | undefined): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
