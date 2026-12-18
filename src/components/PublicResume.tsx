"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { ResumePreview } from "@/components/preview/ResumePreview";
import { Logo } from "@/components/ui";
import type { ResumeData, ResumeSettings } from "@/resume/types";

export function PublicResume({
  slug,
  name,
  headline,
  data,
  settings,
  photoSrc,
}: {
  slug: string;
  name: string;
  headline: string;
  data: ResumeData;
  settings: ResumeSettings;
  photoSrc: string | null;
}) {
  useEffect(() => {
    document.title = `${name} · Currículum`;
  }, [name]);

  return (
    <div className="min-h-screen bg-[#e7e3db]">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5">
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold text-ink">{name}</p>
            {headline ? <p className="truncate text-xs text-stone-500">{headline}</p> : null}
          </div>
          <a
            href={`/api/public/${slug}/pdf`}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-ink px-4 text-sm font-medium text-white shadow-sm hover:bg-ink-soft"
          >
            <Download className="size-4" /> Descargar PDF
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-3 py-8 sm:px-6 sm:py-12">
        <ResumePreview data={data} settings={settings} photoSrc={photoSrc} maxScale={1.15} interactiveLinks />
      </main>
      <footer className="pb-10 text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-xs text-stone-500 hover:text-ink">
          Creado con <Logo className="scale-75" />
        </Link>
      </footer>
    </div>
  );
}
