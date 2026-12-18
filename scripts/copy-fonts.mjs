// Copia los archivos de fuentes (subset latin) desde @fontsource a public/fonts.
// Uso: node scripts/copy-fonts.mjs
// Las fuentes quedan versionadas en public/fonts, así que solo hace falta
// ejecutarlo al añadir o actualizar una familia tipográfica.
import { copyFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "fonts");
mkdirSync(out, { recursive: true });

const variable = [
  "inter", "montserrat", "raleway", "open-sans", "dm-sans", "manrope", "work-sans", "nunito-sans",
  "playfair-display", "merriweather", "lora", "eb-garamond", "cormorant-garamond", "source-serif-4",
  "crimson-pro", "libre-baskerville",
];

let copied = 0;
for (const name of variable) {
  for (const style of ["normal", "italic"]) {
    const file = `${name}-latin-wght-${style}.woff2`;
    const src = join(root, "node_modules", "@fontsource-variable", name, "files", file);
    if (!existsSync(src)) continue; // algunas familias no tienen cursiva
    copyFileSync(src, join(out, file));
    copied++;
  }
}

for (const file of ["lato-latin-400-normal.woff2", "lato-latin-400-italic.woff2", "lato-latin-700-normal.woff2", "lato-latin-300-normal.woff2"]) {
  copyFileSync(join(root, "node_modules", "@fontsource", "lato", "files", file), join(out, file));
  copied++;
}

console.log(`Copiadas ${copied} fuentes a public/fonts`);
