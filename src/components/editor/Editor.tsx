"use client";

import clsx from "clsx";
import {
  ArrowLeft,
  Check,
  CloudOff,
  Download,
  Eye,
  FileJson,
  FileUp,
  Loader2,
  Maximize2,
  Minus,
  MoreHorizontal,
  Palette,
  Paperclip,
  PenLine,
  Plus,
  Redo2,
  Share2,
  SquareArrowOutUpRight,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ResumePreview } from "@/components/preview/ResumePreview";
import { toast } from "@/components/toast";
import { Button, Menu } from "@/components/ui";
import type { DocumentInfo } from "@/lib/document-types";
import { normalizeData } from "@/resume/normalize";
import { getTemplateMeta } from "@/resume/templates/meta";
import type { ResumeData, ResumeSettings } from "@/resume/types";
import { AttachmentsPanel, type AttachmentsState } from "./AttachmentsPanel";
import { ContentPanel } from "./ContentPanel";
import { DesignPanel } from "./DesignPanel";
import { ShareModal } from "./ShareModal";
import { useAutosave, useEditorDoc, type SaveStatus } from "./useEditorDoc";

export interface EditorResume {
  id: string;
  title: string;
  data: ResumeData;
  settings: ResumeSettings;
  isPublic: boolean;
  slug: string | null;
  attachmentIds: string[];
  includeAttachments: boolean;
}

const ZOOMS = [0.5, 0.65, 0.8, 1, 1.25, 1.5];

function StatusBadge({ status }: { status: SaveStatus }) {
  const map = {
    saved: { icon: <Check className="size-3.5" />, text: "Guardado", cls: "text-emerald-700" },
    pending: { icon: <span className="size-1.5 rounded-full bg-amber-500" />, text: "Cambios sin guardar", cls: "text-stone-500" },
    saving: { icon: <Loader2 className="size-3.5 animate-spin" />, text: "Guardando…", cls: "text-stone-500" },
    error: { icon: <CloudOff className="size-3.5" />, text: "Sin conexión · reintentando", cls: "text-red-600" },
  }[status];
  return (
    <span className={clsx("hidden items-center gap-1.5 text-xs font-medium md:inline-flex", map.cls)} aria-live="polite">
      {map.icon}
      {map.text}
    </span>
  );
}

export function Editor({
  resume,
  initialPhoto,
  initialDocuments,
}: {
  resume: EditorResume;
  initialPhoto: string | null;
  initialDocuments: DocumentInfo[];
}) {
  const { doc, actions, undo, redo, canUndo, canRedo } = useEditorDoc({
    title: resume.title,
    data: resume.data,
    settings: resume.settings,
  });
  const { status, saveNow } = useAutosave(resume.id, doc);
  const [photoSrc, setPhotoSrc] = useState<string | null>(initialPhoto);
  const [tab, setTab] = useState<"content" | "design" | "attachments">("content");
  const [documents, setDocuments] = useState(initialDocuments);
  const [attachments, setAttachments] = useState<AttachmentsState>({
    ids: resume.attachmentIds,
    include: resume.includeAttachments,
  });
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [zoom, setZoom] = useState<"fit" | number>("fit");
  const [pages, setPages] = useState(1);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [share, setShare] = useState({ isPublic: resume.isPublic, slug: resume.slug });
  const importRef = useRef<HTMLInputElement>(null);

  const meta = getTemplateMeta(doc.settings.template);
  const docsById = new Map(documents.map((d) => [d.id, d]));
  const attachedDocs = attachments.ids.map((id) => docsById.get(id)).filter((d) => d !== undefined);
  const annexPages = attachments.include ? attachedDocs.reduce((n, d) => n + d.pages, 0) : 0;

  // Atajos de teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        redo();
      } else if (key === "s") {
        e.preventDefault();
        void saveNow().then((ok) => toast(ok ? "Cambios guardados" : "No se pudo guardar", ok ? "success" : "error"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo, saveNow]);

  const downloadPdf = useCallback(async (withAnnexes = true) => {
    setPdfLoading(true);
    try {
      if (!(await saveNow())) throw new Error("No se pudieron guardar los cambios antes de generar el PDF");
      const res = await fetch(`/api/resumes/${resume.id}/pdf${withAnnexes ? "" : "?anexos=0"}`);
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo generar el PDF");
      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = /filename\*=UTF-8''([^;]+)/.exec(disposition);
      const name = match ? decodeURIComponent(match[1]) : `${doc.title || "CV"}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      toast(name.includes("con anexos") ? "PDF con anexos descargado" : "PDF descargado");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setPdfLoading(false);
    }
  }, [resume.id, saveNow, doc.title]);

  async function openPdf() {
    const win = window.open("about:blank", "_blank");
    if (await saveNow()) {
      if (win) win.location.href = `/api/resumes/${resume.id}/pdf?view=1`;
    } else {
      win?.close();
      toast("No se pudo guardar antes de abrir el PDF", "error");
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ title: doc.title, data: doc.data, settings: doc.settings }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.title || "cv"}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async function importJson(file: File) {
    try {
      const json = JSON.parse(await file.text());
      const data = normalizeData(json.data ?? json);
      if (!data.sections.length && !data.basics.firstName) throw new Error();
      actions.replaceData({ ...data, basics: { ...data.basics, photoId: doc.data.basics.photoId } });
      toast("Datos importados. Puedes deshacer con Ctrl+Z.");
    } catch {
      toast("El archivo no tiene un formato válido de MiCV", "error");
    }
  }

  const fitScale = zoom === "fit";

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-paper">
      {/* Barra superior */}
      <header className="z-20 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-white px-2 sm:px-3">
        <Link
          href="/panel"
          onClick={() => void saveNow()}
          className="grid size-9 place-items-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-ink"
          aria-label="Volver a mis CV"
          title="Volver a mis CV"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <input
            value={doc.title}
            onChange={(e) => actions.setTitle(e.target.value)}
            maxLength={120}
            aria-label="Nombre del CV"
            title="Haz clic para cambiar el nombre"
            className="h-9 w-full max-w-[280px] min-w-[96px] truncate rounded-lg border border-transparent bg-transparent px-2 text-[15px] font-semibold text-ink outline-none hover:border-line focus:border-ink/30 focus:bg-white"
          />
          <StatusBadge status={status} />
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="max-[380px]:hidden" onClick={undo} disabled={!canUndo} aria-label="Deshacer (Ctrl+Z)" title="Deshacer (Ctrl+Z)">
            <Undo2 className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" className="max-[380px]:hidden" onClick={redo} disabled={!canRedo} aria-label="Rehacer (Ctrl+Y)" title="Rehacer (Ctrl+Y)">
            <Redo2 className="size-4" />
          </Button>
          <Menu
            label="Más acciones"
            trigger={
              <span className="grid size-8 cursor-pointer place-items-center rounded-lg text-ink-soft hover:bg-stone-100">
                <MoreHorizontal className="size-4" />
              </span>
            }
            items={[
              { label: "Ver o imprimir PDF", icon: SquareArrowOutUpRight, onSelect: openPdf },
              ...(annexPages
                ? [{ label: "Descargar solo el CV (sin anexos)", icon: Download, onSelect: () => void downloadPdf(false) }]
                : []),
              "separator",
              { label: "Exportar datos (JSON)", icon: FileJson, onSelect: exportJson },
              { label: "Importar datos (JSON)", icon: FileUp, onSelect: () => importRef.current?.click() },
            ]}
          />
          <Button variant="secondary" size="sm" className="ml-1 max-sm:hidden" onClick={() => setShareOpen(true)}>
            <Share2 className="size-3.5" /> Compartir
          </Button>
          <Button size="sm" className="ml-1" onClick={() => void downloadPdf()} loading={pdfLoading}>
            {pdfLoading ? null : <Download className="size-3.5" />}
            <span className="hidden sm:inline">Descargar PDF</span>
            <span className="sm:hidden">PDF</span>
          </Button>
        </div>
        <input
          ref={importRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void importJson(f);
          }}
        />
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Panel de edición */}
        <aside
          className={clsx(
            "flex min-h-0 w-full flex-col border-r border-line bg-paper lg:w-[470px] xl:w-[520px]",
            mobileView === "preview" && "hidden lg:flex",
          )}
        >
          <div className="flex shrink-0 gap-1 border-b border-line bg-white px-3 pt-2">
            {(
              [
                ["content", "Contenido", PenLine],
                ["design", "Diseño", Palette],
                ["attachments", "Anexos", Paperclip],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTab(value)}
                className={clsx(
                  "relative flex items-center gap-2 px-4 pt-2 pb-3 text-sm font-medium transition-colors",
                  tab === value ? "text-ink" : "text-stone-500 hover:text-ink",
                )}
                aria-pressed={tab === value}
              >
                <Icon className="size-4" />
                {label}
                {value === "attachments" && attachedDocs.length ? (
                  <span className="rounded-full bg-gold-soft px-1.5 py-px text-[10.5px] font-semibold text-gold-dark tabular-nums">
                    {attachedDocs.length}
                  </span>
                ) : null}
                {tab === value ? <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold" /> : null}
              </button>
            ))}
          </div>
          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
            {tab === "content" ? (
              <ContentPanel
                data={doc.data}
                settings={doc.settings}
                actions={actions}
                photoSrc={photoSrc}
                setPhotoSrc={setPhotoSrc}
                twoColumns={meta.layout === "sidebar"}
              />
            ) : tab === "design" ? (
              <div className="bg-white">
                <DesignPanel settings={doc.settings} actions={actions} />
              </div>
            ) : (
              <AttachmentsPanel
                resumeId={resume.id}
                documents={documents}
                setDocuments={setDocuments}
                state={attachments}
                setState={setAttachments}
                cvPages={pages}
                onOpenFull={openPdf}
              />
            )}
          </div>
        </aside>

        {/* Vista previa */}
        <section className={clsx("flex min-w-0 flex-1 flex-col bg-[#e7e3db]", mobileView === "edit" && "hidden lg:flex")}>
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-black/5 bg-[#efece6]/80 px-4 text-xs text-stone-600">
            <span>
              {meta.name} · {pages} {pages === 1 ? "página" : "páginas"}
              {annexPages ? ` + ${annexPages} de anexos` : ""} · {doc.settings.pageSize === "A4" ? "A4" : "Carta"}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  const cur = typeof zoom === "number" ? zoom : 0.8;
                  const next = [...ZOOMS].reverse().find((z) => z < cur - 0.001);
                  if (next) setZoom(next);
                }}
                className="grid size-7 place-items-center rounded-md hover:bg-black/5"
                aria-label="Alejar"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="w-12 text-center tabular-nums">{fitScale ? "Ajustar" : `${Math.round((zoom as number) * 100)} %`}</span>
              <button
                type="button"
                onClick={() => {
                  const cur = typeof zoom === "number" ? zoom : 0.8;
                  const next = ZOOMS.find((z) => z > cur + 0.001);
                  if (next) setZoom(next);
                }}
                className="grid size-7 place-items-center rounded-md hover:bg-black/5"
                aria-label="Acercar"
              >
                <Plus className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom("fit")}
                className={clsx("ml-1 grid size-7 place-items-center rounded-md hover:bg-black/5", fitScale && "text-gold-dark")}
                aria-label="Ajustar al ancho"
                title="Ajustar al ancho"
              >
                <Maximize2 className="size-3.5" />
              </button>
            </div>
          </div>
          <div className="thin-scroll min-h-0 flex-1 overflow-auto px-4 py-8 sm:px-10">
            <ResumePreview
              data={doc.data}
              settings={doc.settings}
              photoSrc={photoSrc}
              zoom={zoom}
              maxScale={1}
              onPagesChange={setPages}
              className={typeof zoom === "number" ? "w-max min-w-full" : undefined}
            />
          </div>
        </section>
      </div>

      {/* Navegación móvil */}
      <div className="flex shrink-0 border-t border-line bg-white p-2 lg:hidden">
        {(
          [
            ["edit", "Editar", PenLine],
            ["preview", "Vista previa", Eye],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            type="button"
            onClick={() => setMobileView(value)}
            className={clsx(
              "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium",
              mobileView === value ? "bg-ink text-white" : "text-stone-600",
            )}
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="ml-2 grid w-12 place-items-center rounded-lg text-stone-600"
          aria-label="Compartir"
        >
          <Share2 className="size-4" />
        </button>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        resumeId={resume.id}
        isPublic={share.isPublic}
        slug={share.slug}
        onChange={setShare}
      />
    </div>
  );
}
