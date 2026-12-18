// Genera un PDF de ejemplo por cada plantilla (útil para revisar diseños).
// Uso: npx tsx scripts/render-samples.ts [carpeta-salida]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import puppeteer from "puppeteer";
import { createSampleResume, templateDefaults } from "../src/resume/defaults";
import { fontFaceCss } from "../src/resume/fonts";
import { PLACEHOLDER_PHOTO } from "../src/resume/icons";
import { buildDocument, renderResume } from "../src/resume/render";
import { TEMPLATE_IDS } from "../src/resume/templates/meta";

const out = resolve(process.argv[2] ?? "samples");
mkdirSync(out, { recursive: true });

const inline = (file: string) =>
  `data:font/woff2;base64,${readFileSync(join("public", "fonts", file)).toString("base64")}`;

async function main() {
const browser = await puppeteer.launch({ headless: true });
try {
  for (const id of TEMPLATE_IDS) {
    const data = createSampleResume();
    const settings = templateDefaults(id);
    const r = renderResume(data, settings, { mode: "print", photoSrc: PLACEHOLDER_PHOTO });
    const html = buildDocument(r, {
      mode: "print",
      fontCss: fontFaceCss([settings.headingFont, settings.bodyFont], inline),
      title: "CV",
      lang: settings.language,
    });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true });
    writeFileSync(join(out, `${id}.pdf`), pdf);
    writeFileSync(join(out, `${id}.html`), html);
    await page.close();
    console.log(`✓ ${id}`);
  }
} finally {
  await browser.close();
}
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
