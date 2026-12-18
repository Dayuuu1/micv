"use client";

import clsx from "clsx";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { fontFaceCss, fontUrl } from "@/resume/fonts";
import { PAGE_SIZES, renderResume } from "@/resume/render";
import type { ResumeData, ResumeSettings } from "@/resume/types";

const MM = 96 / 25.4;
const GAP = 28;

/*
 * Cómo funciona la paginación:
 * El CV se dibuja dentro de un contenedor multicolumna del tamaño exacto de
 * una página. El contenido que no cabe fluye a nuevas columnas, y Chrome
 * aplica las mismas reglas de corte que al imprimir (break-inside, márgenes
 * clonados...). Cada columna se muestra luego como una hoja independiente,
 * así la vista previa coincide con el PDF generado en el servidor.
 */
const PREVIEW_CSS = `
html.preview{overflow:hidden}
html.preview,html.preview body{background:transparent;margin:0}
#measure{position:absolute;left:0;top:0;visibility:hidden;pointer-events:none}
.paginator{width:var(--page-w);height:var(--page-h);column-count:1;column-gap:0;column-fill:auto}
#pages{display:flex;flex-direction:column;gap:${GAP}px}
.preview-page{position:relative;width:var(--page-w);height:var(--page-h);overflow:hidden;background:var(--page-bg);box-shadow:0 1px 2px rgba(23,33,47,.08),0 12px 32px -10px rgba(23,33,47,.25)}
.preview-page>.paginator{position:absolute;left:0;top:0}
`;

const SHELL = `<!DOCTYPE html><html class="preview"><head><meta charset="utf-8"><style id="fonts"></style><style id="tpl"></style><style>${PREVIEW_CSS}</style></head><body><div id="measure" class="paginator"></div><div id="pages"></div></body></html>`;

function paginate(doc: Document, body: string): number {
  const measure = doc.getElementById("measure");
  const pages = doc.getElementById("pages");
  if (!measure || !pages) return 1;
  measure.innerHTML = body;
  const width = measure.getBoundingClientRect().width;
  const count = Math.max(1, Math.min(30, Math.ceil((measure.scrollWidth - 2) / width)));
  const fragment = doc.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const page = doc.createElement("div");
    page.className = "preview-page";
    const content = doc.createElement("div");
    content.className = "paginator";
    content.style.transform = `translateX(${-i * width}px)`;
    content.innerHTML = body;
    page.appendChild(content);
    fragment.appendChild(page);
  }
  pages.replaceChildren(fragment);
  measure.innerHTML = "";
  return count;
}

export interface PreviewProps {
  data: ResumeData;
  settings: ResumeSettings;
  photoSrc: string | null;
  /** 'fit' ajusta al ancho disponible; un número fija la escala */
  zoom?: "fit" | number;
  /** Escala máxima en modo 'fit' */
  maxScale?: number;
  /** Abre los enlaces en una pestaña nueva al hacer clic */
  interactiveLinks?: boolean;
  onPagesChange?: (pages: number) => void;
  className?: string;
}

export function ResumePreview({
  data,
  settings,
  photoSrc,
  zoom = "fit",
  maxScale = 1.1,
  interactiveLinks = false,
  onPagesChange,
  className,
}: PreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [pages, setPages] = useState(1);
  const [containerWidth, setContainerWidth] = useState(0);

  const deferredData = useDeferredValue(data);
  const deferredSettings = useDeferredValue(settings);

  const output = useMemo(
    () => renderResume(deferredData, deferredSettings, { mode: "preview", photoSrc }),
    [deferredData, deferredSettings, photoSrc],
  );
  const fontCss = useMemo(
    () => fontFaceCss([deferredSettings.headingFont, deferredSettings.bodyFont], fontUrl),
    [deferredSettings.headingFont, deferredSettings.bodyFont],
  );

  const page = PAGE_SIZES[deferredSettings.pageSize];
  const pageW = page.w * MM;
  const pageH = page.h * MM;
  const totalH = pages * pageH + (pages - 1) * GAP;

  // Ancho disponible
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // El iframe puede cargar antes de que React registre onLoad
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc?.readyState === "complete" && doc.getElementById("pages")) setReady(true);
  }, []);

  // Pintar y paginar
  useEffect(() => {
    if (!ready) return;
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    let cancelled = false;
    const fontsEl = doc.getElementById("fonts");
    if (fontsEl && fontsEl.textContent !== fontCss) fontsEl.textContent = fontCss;
    const tplEl = doc.getElementById("tpl");
    if (tplEl) tplEl.textContent = output.css;

    const run = () => {
      if (cancelled) return;
      const n = paginate(doc, output.body);
      setPages(n);
    };
    run();
    // Las fuentes cambian las medidas: repaginar cuando terminen de cargar
    doc.fonts.ready.then(run);
    const onFonts = () => run();
    doc.fonts.addEventListener("loadingdone", onFonts);
    return () => {
      cancelled = true;
      doc.fonts.removeEventListener("loadingdone", onFonts);
    };
  }, [ready, output, fontCss]);

  useEffect(() => {
    onPagesChange?.(pages);
  }, [pages, onPagesChange]);

  // Enlaces: nunca navegar dentro del iframe
  useEffect(() => {
    if (!ready) return;
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      e.preventDefault();
      const href = a.getAttribute("href");
      if (interactiveLinks && href && /^(https?:|mailto:|tel:)/i.test(href)) {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    };
    doc.addEventListener("click", onClick);
    return () => doc.removeEventListener("click", onClick);
  }, [ready, interactiveLinks]);

  const scale =
    zoom === "fit" ? (containerWidth > 0 ? Math.min(maxScale, containerWidth / pageW) : 0) : zoom;

  return (
    <div ref={containerRef} className={clsx("w-full", className)}>
      <div
        className="relative mx-auto"
        style={{ width: pageW * scale, height: totalH * scale, opacity: scale ? 1 : 0 }}
      >
        <iframe
          ref={iframeRef}
          title="Vista previa del currículum"
          srcDoc={SHELL}
          sandbox="allow-same-origin"
          onLoad={() => setReady(true)}
          className="absolute top-0 left-0 border-0"
          style={{
            width: pageW,
            height: totalH,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        />
      </div>
    </div>
  );
}
