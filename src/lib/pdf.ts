import "server-only";
import puppeteer, { type Browser } from "puppeteer";

// Un único navegador Chrome headless reutilizado entre peticiones.
const globalForPdf = globalThis as unknown as { pdfBrowser?: Promise<Browser> };

async function getBrowser(): Promise<Browser> {
  if (globalForPdf.pdfBrowser) {
    const existing = await globalForPdf.pdfBrowser.catch(() => null);
    if (existing?.connected) return existing;
  }
  globalForPdf.pdfBrowser = puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
  });
  const browser = await globalForPdf.pdfBrowser;
  browser.on("disconnected", () => {
    globalForPdf.pdfBrowser = undefined;
  });
  return browser;
}

/**
 * Convierte un documento HTML autocontenido en PDF.
 * JavaScript queda desactivado y se bloquea cualquier petición de red: el
 * HTML ya incluye fuentes y foto incrustadas, así que nada sale del servidor.
 */
export async function htmlToPdf(html: string): Promise<Uint8Array> {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setJavaScriptEnabled(false);
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      const url = request.url();
      if (url.startsWith("data:") || url === "about:blank") request.continue();
      else request.abort();
    });
    await page.setContent(html, { waitUntil: "load", timeout: 20_000 });
    return await page.pdf({ printBackground: true, preferCSSPageSize: true, timeout: 30_000 });
  } finally {
    await page.close().catch(() => {});
  }
}
