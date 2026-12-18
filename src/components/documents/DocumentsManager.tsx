"use client";

import clsx from "clsx";
import { Download, ExternalLink, FolderOpen, PenLine, Search, Trash2, UploadCloud } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "@/components/toast";
import { Button, Field, Input, Modal } from "@/components/ui";
import { DOC_ACCEPT, type DocumentInfo } from "@/lib/document-types";
import { DocThumb } from "./DocThumb";
import { docKindLabel, formatBytes, pagesLabel, uploadMany } from "./upload";

const MAX_TOTAL = 300 * 1024 * 1024;

export function DocumentsManager({ initial }: { initial: DocumentInfo[] }) {
  const [docs, setDocs] = useState(initial);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [query, setQuery] = useState("");
  const [renaming, setRenaming] = useState<DocumentInfo | null>(null);
  const [deleting, setDeleting] = useState<DocumentInfo | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalSize = docs.reduce((n, d) => n + d.size, 0);
  const totalPages = docs.reduce((n, d) => n + d.pages, 0);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? docs.filter((d) => d.title.toLowerCase().includes(q) || d.fileName.toLowerCase().includes(q)) : docs;
  }, [docs, query]);

  async function handleFiles(files: File[]) {
    if (!files.length || progress) return;
    const { uploaded, errors } = await uploadMany(files, (done, total) => setProgress({ done, total }));
    setProgress(null);
    if (uploaded.length) {
      setDocs((prev) => [...prev, ...uploaded]);
      toast(uploaded.length === 1 ? "Documento subido" : `${uploaded.length} documentos subidos`);
    }
    for (const e of errors.slice(0, 3)) toast(e, "error");
    if (errors.length > 3) toast(`Y ${errors.length - 3} archivos más no se pudieron subir`, "error");
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight">Mis documentos</h1>
          <p className="mt-2 max-w-2xl text-sm text-stone-500">
            Sube tus certificados, constancias y títulos. Después, en cada CV, elige en la pestaña{" "}
            <strong className="font-medium text-ink">Anexos</strong> cuáles se imprimen junto a él y en qué orden.
          </p>
        </div>
        <Button size="lg" onClick={() => inputRef.current?.click()} disabled={!!progress}>
          <UploadCloud className="size-4" /> Subir documentos
        </Button>
      </div>

      {/* Zona para soltar archivos */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFiles([...e.dataTransfer.files]);
        }}
        disabled={!!progress}
        className={clsx(
          "mt-8 flex w-full flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition",
          dragOver ? "border-gold bg-gold-soft/50" : "border-stone-300 bg-white hover:border-gold/60 hover:bg-gold-soft/20",
        )}
      >
        {progress ? (
          <div className="w-full max-w-sm">
            <p className="text-sm font-medium text-ink">
              Subiendo {Math.min(progress.done + 1, progress.total)} de {progress.total}…
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-gold transition-all duration-300"
                style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <span className="grid size-12 place-items-center rounded-2xl bg-gold-soft text-gold-dark">
              <UploadCloud className="size-6" />
            </span>
            <span className="mt-4 text-[15px] font-medium text-ink">Arrastra tus archivos aquí o haz clic para elegirlos</span>
            <span className="mt-1 text-sm text-stone-500">PDF, JPG o PNG · hasta 20 MB por archivo · puedes subir varios a la vez</span>
          </>
        )}
      </button>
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

      {docs.length ? (
        <>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-stone-500">
              <strong className="font-semibold text-ink">{docs.length}</strong> {docs.length === 1 ? "documento" : "documentos"} ·{" "}
              {totalPages} {totalPages === 1 ? "página" : "páginas"} · {formatBytes(totalSize)} de {formatBytes(MAX_TOTAL)}
            </p>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar documento" className="pl-9" aria-label="Buscar documento" />
            </div>
          </div>
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            {visible.map((d) => (
              <li key={d.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
                <DocThumb doc={d} />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[14.5px] font-medium text-ink">{d.title}</p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {docKindLabel(d.mime)} · {pagesLabel(d.pages)} · {formatBytes(d.size)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <a
                    href={`/api/documents/${d.id}`}
                    target="_blank"
                    rel="noopener"
                    className="grid size-8 place-items-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-ink"
                    title="Ver"
                    aria-label={`Ver ${d.title}`}
                  >
                    <ExternalLink className="size-4" />
                  </a>
                  <a
                    href={`/api/documents/${d.id}?download=1`}
                    className="grid size-8 place-items-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-ink max-sm:hidden"
                    title="Descargar"
                    aria-label={`Descargar ${d.title}`}
                  >
                    <Download className="size-4" />
                  </a>
                  <Button variant="ghost" size="icon" onClick={() => setRenaming(d)} title="Cambiar nombre" aria-label={`Cambiar nombre de ${d.title}`}>
                    <PenLine className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleting(d)}
                    className="hover:bg-red-50 hover:text-red-600"
                    title="Eliminar"
                    aria-label={`Eliminar ${d.title}`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
            {!visible.length ? <li className="px-5 py-8 text-center text-sm text-stone-500">Ningún documento coincide con «{query}».</li> : null}
          </ul>
        </>
      ) : (
        <div className="mt-10 flex flex-col items-center text-center text-sm text-stone-500">
          <FolderOpen className="size-8 text-stone-300" />
          <p className="mt-3">Todavía no has subido documentos.</p>
        </div>
      )}

      <RenameDocModal
        doc={renaming}
        onClose={() => setRenaming(null)}
        onSaved={(updated) => setDocs((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))}
      />
      <DeleteDocModal
        doc={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={(id) => setDocs((prev) => prev.filter((d) => d.id !== id))}
      />
    </div>
  );
}

export function RenameDocModal({
  doc,
  onClose,
  onSaved,
}: {
  doc: DocumentInfo | null;
  onClose: () => void;
  onSaved: (doc: DocumentInfo) => void;
}) {
  const [saving, setSaving] = useState(false);
  return (
    <Modal open={!!doc} onClose={onClose} title="Cambiar nombre" description="Así aparecerá en tu lista de documentos y anexos.">
      {doc ? (
        <form
          key={doc.id}
          onSubmit={async (e) => {
            e.preventDefault();
            const title = String(new FormData(e.currentTarget).get("title") ?? "").trim();
            if (!title) return;
            setSaving(true);
            try {
              const res = await fetch(`/api/documents/${doc.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title }),
              });
              const json = await res.json();
              if (!res.ok) throw new Error(json.error ?? "No se pudo cambiar el nombre");
              onSaved(json);
              onClose();
            } catch (err) {
              toast((err as Error).message, "error");
            } finally {
              setSaving(false);
            }
          }}
        >
          <Field label="Nombre del documento">
            {(id) => <Input id={id} name="title" defaultValue={doc.title} maxLength={160} required />}
          </Field>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              Guardar
            </Button>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}

function DeleteDocModal({
  doc,
  onClose,
  onDeleted,
}: {
  doc: DocumentInfo | null;
  onClose: () => void;
  onDeleted: (id: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      open={!!doc}
      onClose={onClose}
      title="¿Eliminar documento?"
      size="sm"
      description={doc ? <>Se eliminará «{doc.title}» y se quitará de los CV donde esté anexado.</> : null}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            loading={busy}
            onClick={async () => {
              if (!doc) return;
              setBusy(true);
              try {
                const res = await fetch(`/api/documents/${doc.id}`, { method: "DELETE" });
                if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "No se pudo eliminar");
                onDeleted(doc.id);
                toast("Documento eliminado");
                onClose();
              } catch (err) {
                toast((err as Error).message, "error");
              } finally {
                setBusy(false);
              }
            }}
          >
            Eliminar
          </Button>
        </>
      }
    />
  );
}
