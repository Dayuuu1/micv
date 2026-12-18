"use client";

import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { createSampleResume, templateDefaults } from "@/resume/defaults";
import { fontFaceCss, fontUrl } from "@/resume/fonts";
import { buildDocument, PAGE_SIZES, renderResume } from "@/resume/render";
import type { ResumeData, ResumeSettings, TemplateId } from "@/resume/types";

const MM = 96 / 25.4;
/** Retrato de muestra para las miniaturas de ejemplo (Pexels, licencia libre). */
const SAMPLE_PHOTO = "/images/sample-portrait.jpg";
let sample: ResumeData | null = null;

interface ThumbProps {
  /** Plantilla de ejemplo (usa datos de muestra) */
  template?: TemplateId;
  /** O bien datos y ajustes reales */
  data?: ResumeData;
  settings?: ResumeSettings;
  photoSrc?: string | null;
  className?: string;
}

/** Miniatura de la primera página de un CV, escalada al ancho del contenedor. */
export function TemplateThumb({ template, data, settings, photoSrc, className }: ThumbProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  const s = useMemo(() => settings ?? templateDefaults(template ?? "aurora"), [settings, template]);
  const page = PAGE_SIZES[s.pageSize];
  const pageW = page.w * MM;
  const pageH = page.h * MM;

  const html = useMemo(() => {
    const d = data ?? (sample ??= createSampleResume());
    const out = renderResume(d, s, { mode: "thumb", photoSrc: data ? (photoSrc ?? null) : SAMPLE_PHOTO });
    return buildDocument(out, {
      mode: "thumb",
      fontCss: fontFaceCss([s.headingFont, s.bodyFont], fontUrl),
      title: "",
      lang: s.language,
    });
  }, [data, s, photoSrc]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = width / pageW;

  return (
    <div
      ref={ref}
      className={clsx("relative w-full overflow-hidden bg-white", className)}
      style={{ aspectRatio: `${page.w} / ${page.h}` }}
    >
      {width > 0 ? (
        <iframe
          title="Miniatura"
          srcDoc={html}
          sandbox="allow-same-origin"
          tabIndex={-1}
          aria-hidden
          loading="lazy"
          className="pointer-events-none absolute top-0 left-0 border-0"
          style={{ width: pageW, height: pageH, transform: `scale(${scale})`, transformOrigin: "0 0" }}
        />
      ) : null}
    </div>
  );
}
