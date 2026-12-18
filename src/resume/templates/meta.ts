import type { ResumeSettings, TemplateId } from "../types";

export type TemplateLayout = "single" | "sidebar";

/** Parte del estilo que aporta cada plantilla al seleccionarla */
export type TemplateStyle = Pick<
  ResumeSettings,
  "accent" | "headingFont" | "bodyFont" | "headingStyle" | "uppercaseHeadings" | "sidebarPosition"
>;

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  description: string;
  layout: TemplateLayout;
  /** Si admite foto */
  photo: boolean;
  style: TemplateStyle;
}

export const TEMPLATE_META: TemplateMeta[] = [
  {
    id: "aurora",
    name: "Aurora",
    description: "Moderna, con barra lateral de color y foto destacada.",
    layout: "sidebar",
    photo: true,
    style: { accent: "#1f3a5f", headingFont: "montserrat", bodyFont: "inter", headingStyle: "line", uppercaseHeadings: true, sidebarPosition: "left" },
  },
  {
    id: "elegante",
    name: "Elegante",
    description: "Tipografía serif refinada y fechas en columna.",
    layout: "single",
    photo: true,
    style: { accent: "#9a7b4f", headingFont: "playfair-display", bodyFont: "lato", headingStyle: "line", uppercaseHeadings: true, sidebarPosition: "left" },
  },
  {
    id: "ejecutivo",
    name: "Ejecutivo",
    description: "Cabecera de color a todo el ancho y dos columnas.",
    layout: "sidebar",
    photo: true,
    style: { accent: "#0f4c5c", headingFont: "raleway", bodyFont: "open-sans", headingStyle: "bar", uppercaseHeadings: true, sidebarPosition: "right" },
  },
  {
    id: "clasico",
    name: "Clásico",
    description: "Formal y centrado, ideal para perfiles tradicionales.",
    layout: "single",
    photo: true,
    style: { accent: "#7a2531", headingFont: "eb-garamond", bodyFont: "source-serif-4", headingStyle: "line", uppercaseHeadings: true, sidebarPosition: "left" },
  },
  {
    id: "horizonte",
    name: "Horizonte",
    description: "Línea de tiempo y panel lateral suave.",
    layout: "sidebar",
    photo: true,
    style: { accent: "#0e7c66", headingFont: "lora", bodyFont: "nunito-sans", headingStyle: "short", uppercaseHeadings: false, sidebarPosition: "right" },
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Estilo suizo: aire, jerarquía y títulos en margen.",
    layout: "single",
    photo: true,
    style: { accent: "#2b2b2b", headingFont: "dm-sans", bodyFont: "dm-sans", headingStyle: "plain", uppercaseHeadings: true, sidebarPosition: "left" },
  },
  {
    id: "ats",
    name: "ATS",
    description: "Sencilla y legible por sistemas de selección automáticos.",
    layout: "single",
    photo: false,
    style: { accent: "#1a1a1a", headingFont: "lato", bodyFont: "lato", headingStyle: "line", uppercaseHeadings: true, sidebarPosition: "left" },
  },
];

export const TEMPLATE_IDS = TEMPLATE_META.map((t) => t.id);

export function getTemplateMeta(id: string): TemplateMeta {
  return TEMPLATE_META.find((t) => t.id === id) ?? TEMPLATE_META[0];
}
