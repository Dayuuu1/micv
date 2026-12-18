// Catálogo de fuentes auto-alojadas en /public/fonts (ver scripts/copy-fonts.mjs).

export interface FontFile {
  file: string;
  style: "normal" | "italic";
  /** Rango de pesos ('100 900') o peso fijo ('400') */
  weight: string;
}

export interface FontDef {
  id: string;
  name: string;
  category: "sans" | "serif";
  files: FontFile[];
}

function variable(id: string, name: string, category: FontDef["category"], weight: string, italic = true): FontDef {
  const files: FontFile[] = [{ file: `${id}-latin-wght-normal.woff2`, style: "normal", weight }];
  if (italic) files.push({ file: `${id}-latin-wght-italic.woff2`, style: "italic", weight });
  return { id, name, category, files };
}

export const FONTS: FontDef[] = [
  variable("inter", "Inter", "sans", "100 900"),
  variable("montserrat", "Montserrat", "sans", "100 900"),
  variable("raleway", "Raleway", "sans", "100 900"),
  variable("open-sans", "Open Sans", "sans", "300 800"),
  variable("dm-sans", "DM Sans", "sans", "100 1000"),
  variable("manrope", "Manrope", "sans", "200 800", false),
  variable("work-sans", "Work Sans", "sans", "100 900"),
  variable("nunito-sans", "Nunito Sans", "sans", "200 1000"),
  {
    id: "lato",
    name: "Lato",
    category: "sans",
    files: [
      { file: "lato-latin-300-normal.woff2", style: "normal", weight: "300" },
      { file: "lato-latin-400-normal.woff2", style: "normal", weight: "400" },
      { file: "lato-latin-400-italic.woff2", style: "italic", weight: "400" },
      { file: "lato-latin-700-normal.woff2", style: "normal", weight: "700" },
    ],
  },
  variable("playfair-display", "Playfair Display", "serif", "400 900"),
  variable("merriweather", "Merriweather", "serif", "300 900"),
  variable("lora", "Lora", "serif", "400 700"),
  variable("eb-garamond", "EB Garamond", "serif", "400 800"),
  variable("cormorant-garamond", "Cormorant Garamond", "serif", "300 700"),
  variable("source-serif-4", "Source Serif 4", "serif", "200 900"),
  variable("crimson-pro", "Crimson Pro", "serif", "200 900"),
  variable("libre-baskerville", "Libre Baskerville", "serif", "400 700"),
];

export const FONT_IDS = new Set(FONTS.map((f) => f.id));

export function getFont(id: string): FontDef {
  return FONTS.find((f) => f.id === id) ?? FONTS[0];
}

/** Valor para `font-family` con fuentes de respaldo adecuadas. */
export function fontStack(id: string): string {
  const f = getFont(id);
  const fallback =
    f.category === "serif"
      ? 'Georgia, "Times New Roman", serif'
      : '"Helvetica Neue", Arial, sans-serif';
  return `"${f.name}", ${fallback}`;
}

/**
 * Reglas @font-face para las fuentes indicadas.
 * `resolve` devuelve la URL de cada archivo: en el navegador apunta a
 * /fonts/..., en el servidor se incrusta como data: URL (base64) para que el
 * PDF no dependa de la red.
 */
export function fontFaceCss(ids: string[], resolve: (file: string) => string): string {
  const unique = [...new Set(ids)].map(getFont);
  return unique
    .flatMap((f) =>
      f.files.map(
        (file) =>
          `@font-face{font-family:"${f.name}";font-style:${file.style};font-weight:${file.weight};font-display:block;src:url("${resolve(file.file)}") format("woff2");}`,
      ),
    )
    .join("\n");
}

export const fontUrl = (file: string) => `/fonts/${file}`;
