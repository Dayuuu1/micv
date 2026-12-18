import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fontFaceCss } from "@/resume/fonts";

const cache = new Map<string, string>();

function inlineFont(file: string): string {
  let data = cache.get(file);
  if (!data) {
    if (!/^[\w.-]+\.woff2$/.test(file)) throw new Error("Nombre de fuente no válido");
    const bytes = readFileSync(join(process.cwd(), "public", "fonts", file));
    data = `data:font/woff2;base64,${bytes.toString("base64")}`;
    cache.set(file, data);
  }
  return data;
}

/** @font-face con las fuentes incrustadas en base64 (para el PDF). */
export function inlineFontCss(fontIds: string[]): string {
  return fontFaceCss(fontIds, inlineFont);
}
