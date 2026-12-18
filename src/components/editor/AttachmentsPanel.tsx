"use client";

import clsx from "clsx";
import { ArrowDown, ArrowUp, ExternalLink, FolderOpen, Paperclip, Plus, Printer, UploadCloud, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { DocThumb } from "@/components/documents/DocThumb";
import { docKindLabel, pagesLabel, uploadMany } from "@/components/documents/upload";
import { toast } from "@/components/toast";
import { Button, Switch } from "@/components/ui";
import { DOC_ACCEPT, type DocumentInfo } from "@/lib/document-types";

export interface AttachmentsState {
  ids: string[];
  include: boolean;
}

interface Props {
  resumeId: string;
  documents: DocumentInfo[];
  setDocuments: (fn: (prev: DocumentInfo[]) => DocumentInfo[]) => void;
  state: AttachmentsState;
  setState: (s: AttachmentsState) => void;
  cvPages: number;
  onOpenFull: () => void;
}

/** Pestaña «Anexos»: certificados y constancias que se imprimen después del CV. */
export function AttachmentsPanel({ resumeId, documents, setDocuments, state, setState, cvPages, onOpenFull }: Props) {
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const byId = new Map(documents.map((d) => [d.id, d]));
  const attached = state.ids.map((id) => byId.get(id)).filter((d): d is DocumentInfo => !!d);
  const available = documents.filter((d) => !state.ids.includes(d.id));
  const annexPages = attached.reduce((n, d) => n + d.pages, 0);

  /** Guarda en el servidor; si falla, vuelve al estado anterior. */
  async function save(next: AttachmentsState) {
    const prev = state;
    setState(next);
    try {
      const res = await fetch(`/api/resumes/${resumeId}/attachments`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudieron guardar los anexos");
      const saved = (await res.json()) as AttachmentsState;
      setState(saved);
    } catch (e) {
      setState(prev);
      toast((e as Error).message, "error");
    }
  }

  function move(index: number, delta: number) {
    const ids = attached.map((d) => d.id);
    const target = index + delta;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    void save({ ...state, ids });
  }

  async function handleFiles(files: File[]) {
    if (!files.length || progress) return;
    const { uploaded, errors } = await uploadMany(files, (done, total) => setProgress({ done, total }), resumeId);
    setProgress(null);
    if (uploaded.length) {
      setDocuments((prev) => [...prev, ...uploaded]);
      // El servidor ya los añadió al final de los anexos de este CV
      setState({ ...state, ids: [...attached.map((d) => d.id), ...uploaded.map((d) => d.id)] });
      toast(uploaded.length === 1 ? "Documento subido y anexado" : `${uploaded.length} documentos subidos y anexados`);
    }
    for (const e of errors.slice(0, 3)) toast(e, "error");
  }

  return (
    <div className="space-y-4 p-4 sm:p-5">
      {/* Resumen y opciones */}
      <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-dark">
            <Paperclip className="size-5" />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-ink">Certificados y constancias</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-stone-500">
              Se añaden después de tu CV, en este orden, en un único PDF listo para enviar o imprimir.
            </p>
          </div>
        </div>
        <div className="mt-5 border-t border-line pt-4">
          <Switch
            checked={state.include}
            onChange={(include) => void save({ ...state, include })}
            label="Incluir anexos al descargar el PDF"
            description="Desactívalo para descargar solo el CV. El enlace público nunca muestra los anexos."
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-stone-50 px-4 py-3 text-[13px]">
          <span className="text-stone-600">
            CV: <strong className="text-ink">{cvPages}</strong> {cvPages === 1 ? "pág." : "págs."} · Anexos:{" "}
            <strong className="text-ink">{state.include ? annexPages : 0}</strong> {annexPages === 1 ? "pág." : "págs."}
          </span>
          <Button size="sm" variant="secondary" onClick={onOpenFull} title="Abre el PDF completo; desde ahí puedes imprimirlo">
            <Printer className="size-3.5" /> Ver e imprimir
          </Button>
        </div>
      </div>

      {/* Anexos de este CV */}
      <div className="rounded-2xl border border-line bg-white shadow-soft">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h3 className="text-sm font-semibold text-ink">
            En este CV <span className="font-normal text-stone-500">({attached.length})</span>
          </h3>
          <Button size="sm" variant="ghost" onClick={() => inputRef.current?.click()} disabled={!!progress}>
            <UploadCloud className="size-3.5" /> Subir
          </Button>
        </div>
        {progress ? (
          <div className="border-b border-line px-5 py-3">
            <p className="text-xs font-medium text-stone-600">
              Subiendo {Math.min(progress.done + 1, progress.total)} de {progress.total}…
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
              <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }} />
            </div>
          </div>
        ) : null}
        {attached.length ? (
          <ol className={clsx("divide-y divide-line", !state.include && "opacity-60")}>
            {attached.map((d, i) => (
              <li key={d.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="w-5 shrink-0 text-right text-xs font-semibold text-stone-400 tabular-nums">{i + 1}</span>
                <DocThumb doc={d} className="h-11 w-9" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink" title={d.title}>
                    {d.title}
                  </p>
                  <p className="text-[11.5px] text-stone-500">
                    {docKindLabel(d.mime)} · {pagesLabel(d.pages)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center">
                  <a
                    href={`/api/documents/${d.id}`}
                    target="_blank"
                    rel="noopener"
                    className="grid size-7 place-items-center rounded-md text-stone-400 hover:bg-stone-100 hover:text-ink"
                    title="Ver documento"
                    aria-label={`Ver ${d.title}`}
                  >
                    <ExternalLink className="size-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    className="grid size-7 place-items-center rounded-md text-stone-400 hover:bg-stone-100 hover:text-ink disabled:opacity-30"
                    title="Subir"
                    aria-label={`Mover ${d.title} hacia arriba`}
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === attached.length - 1}
                    className="grid size-7 place-items-center rounded-md text-stone-400 hover:bg-stone-100 hover:text-ink disabled:opacity-30"
                    title="Bajar"
                    aria-label={`Mover ${d.title} hacia abajo`}
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void save({ ...state, ids: attached.filter((x) => x.id !== d.id).map((x) => x.id) })}
                    className="grid size-7 place-items-center rounded-md text-stone-400 hover:bg-red-50 hover:text-red-600"
                    title="Quitar de este CV"
                    aria-label={`Quitar ${d.title} de este CV`}
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="px-5 py-8 text-center text-[13px] text-stone-500">
            Aún no hay anexos. Sube tus certificados o añádelos desde tus documentos.
          </p>
        )}
      </div>

      {/* Documentos disponibles */}
      <div className="rounded-2xl border border-line bg-white shadow-soft">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h3 className="text-sm font-semibold text-ink">
            Otros documentos <span className="font-normal text-stone-500">({available.length})</span>
          </h3>
          {available.length > 1 ? (
            <Button size="sm" variant="ghost" onClick={() => void save({ ...state, ids: [...attached.map((d) => d.id), ...available.map((d) => d.id)] })}>
              <Plus className="size-3.5" /> Añadir todos
            </Button>
          ) : null}
        </div>
        {available.length ? (
          <ul className="divide-y divide-line">
            {available.map((d) => (
              <li key={d.id} className="flex items-center gap-3 px-4 py-2.5">
                <DocThumb doc={d} className="h-11 w-9" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink" title={d.title}>
                    {d.title}
                  </p>
                  <p className="text-[11.5px] text-stone-500">
                    {docKindLabel(d.mime)} · {pagesLabel(d.pages)}
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => void save({ ...state, ids: [...attached.map((x) => x.id), d.id] })}>
                  <Plus className="size-3.5" /> Añadir
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-6 text-center text-[13px] text-stone-500">
            {documents.length ? "Todos tus documentos ya están en este CV." : "Todavía no has subido documentos."}
          </p>
        )}
        <div className="border-t border-line px-5 py-3">
          <Link
            href="/panel/documentos"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gold-dark hover:underline"
          >
            <FolderOpen className="size-3.5" /> Gestionar en «Mis documentos»
          </Link>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={DOC_ACCEPT}
        className="hidden"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          void handleFiles(files);
        }}
      />
    </div>
  );
}
