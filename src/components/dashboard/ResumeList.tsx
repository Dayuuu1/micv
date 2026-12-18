"use client";

import clsx from "clsx";
import { Copy, Download, FilePlus2, Globe, MoreHorizontal, PenLine, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import workspaceImg from "@/assets/images/workspace.jpg";
import { TemplateThumb } from "@/components/preview/TemplateThumb";
import { toast } from "@/components/toast";
import { Button, Field, Input, Menu, Modal } from "@/components/ui";
import { getTemplateMeta, TEMPLATE_META } from "@/resume/templates/meta";
import type { ResumeData, ResumeSettings, TemplateId } from "@/resume/types";

export interface ResumeSummary {
  id: string;
  title: string;
  data: ResumeData;
  settings: ResumeSettings;
  isPublic: boolean;
  slug: string | null;
  updatedAt: string;
}

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });
function relativeTime(iso: string): string {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [604800, "day"],
    [2629800, "week"],
    [31557600, "month"],
  ];
  for (let i = 0; i < steps.length; i++) {
    const [limit, unit] = steps[i];
    if (Math.abs(diff) < limit) {
      const divisor = i === 0 ? 1 : steps[i - 1][0];
      return rtf.format(Math.round(diff / divisor), unit);
    }
  }
  return rtf.format(Math.round(diff / 31557600), "year");
}

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Algo salió mal");
  return json;
}

export function ResumeList({ resumes, firstName }: { resumes: ResumeSummary[]; firstName: string }) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<ResumeSummary | null>(null);
  const [deleting, setDeleting] = useState<ResumeSummary | null>(null);

  async function duplicate(r: ResumeSummary) {
    try {
      await api(`/api/resumes/${r.id}/duplicate`, "POST");
      toast("CV duplicado");
      router.refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gold-dark">Hola, {firstName}</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight">Mis currículums</h1>
        </div>
        <Button size="lg" onClick={() => setCreating(true)}>
          <Plus className="size-4" /> Nuevo CV
        </Button>
      </div>

      {resumes.length === 0 ? (
        <div className="mt-12 grid overflow-hidden rounded-2xl border border-line bg-white shadow-soft md:grid-cols-[1fr_1.1fr]">
          <div className="relative min-h-56 md:min-h-[380px]">
            <Image
              src={workspaceImg}
              alt=""
              fill
              placeholder="blur"
              sizes="(min-width: 768px) 520px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-ink/30 to-transparent md:bg-linear-to-r md:from-transparent md:to-white/10" />
          </div>
          <div className="flex flex-col items-start justify-center px-8 py-12 md:px-12">
            <div className="grid size-14 place-items-center rounded-2xl bg-gold-soft text-gold-dark">
              <FilePlus2 className="size-6" />
            </div>
            <h2 className="mt-5 font-display text-3xl font-semibold">Crea tu primer currículum</h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-stone-500">
              Empieza en blanco o con un ejemplo, elige una plantilla y completa tu información. Podrás actualizarlo
              siempre que quieras.
            </p>
            <Button size="lg" className="mt-7" onClick={() => setCreating(true)}>
              <Plus className="size-4" /> Crear CV
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="group flex aspect-[210/297] flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-white/50 text-stone-500 transition hover:border-gold hover:bg-gold-soft/30 hover:text-gold-dark"
          >
            <span className="grid size-12 place-items-center rounded-full bg-stone-100 transition group-hover:bg-white">
              <Plus className="size-5" />
            </span>
            <span className="mt-3 text-sm font-medium">Nuevo currículum</span>
          </button>

          {resumes.map((r) => (
            <div key={r.id} className="group relative">
              <Link
                href={`/editor/${r.id}`}
                className="block overflow-hidden rounded-xl shadow-soft ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lift"
                aria-label={`Editar ${r.title}`}
              >
                <TemplateThumb
                  data={r.data}
                  settings={r.settings}
                  photoSrc={r.data.basics.photoId ? `/api/photos/${r.data.basics.photoId}` : null}
                />
              </Link>
              <div className="mt-3.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/editor/${r.id}`} className="block truncate font-semibold text-ink hover:underline">
                    {r.title}
                  </Link>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
                    <span>{getTemplateMeta(r.settings.template).name}</span>
                    <span aria-hidden>·</span>
                    <span>Editado {relativeTime(r.updatedAt)}</span>
                  </p>
                  {r.isPublic ? (
                    <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <Globe className="size-3" /> Enlace público activo
                    </span>
                  ) : null}
                </div>
                <Menu
                  label={`Opciones de ${r.title}`}
                  trigger={
                    <span className="grid size-8 cursor-pointer place-items-center rounded-lg text-stone-500 hover:bg-stone-200/60 hover:text-ink">
                      <MoreHorizontal className="size-4" />
                    </span>
                  }
                  items={[
                    { label: "Editar", icon: PenLine, onSelect: () => router.push(`/editor/${r.id}`) },
                    { label: "Cambiar nombre", icon: PenLine, onSelect: () => setRenaming(r) },
                    { label: "Duplicar", icon: Copy, onSelect: () => duplicate(r) },
                    {
                      label: "Descargar PDF",
                      icon: Download,
                      onSelect: () => {
                        const a = document.createElement("a");
                        a.href = `/api/resumes/${r.id}/pdf`;
                        a.download = "";
                        a.click();
                      },
                    },
                    "separator",
                    { label: "Eliminar", icon: Trash2, danger: true, onSelect: () => setDeleting(r) },
                  ]}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <NewResumeModal open={creating} onClose={() => setCreating(false)} />
      <RenameModal resume={renaming} onClose={() => setRenaming(null)} />
      <DeleteModal resume={deleting} onClose={() => setDeleting(null)} />
    </div>
  );
}

function NewResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState<"blank" | "sample">("blank");
  const [template, setTemplate] = useState<TemplateId>("aurora");
  const [loading, setLoading] = useState(false);

  async function create() {
    setLoading(true);
    try {
      const { id } = await api("/api/resumes", "POST", { title: title.trim() || undefined, mode, template });
      router.push(`/editor/${id}`);
    } catch (e) {
      toast((e as Error).message, "error");
      setLoading(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="Nuevo currículum"
      description="Elige cómo empezar y una plantilla. Podrás cambiar todo después."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={create} loading={loading}>
            Crear y empezar a editar
          </Button>
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-[1fr_1.2fr]">
        <Field label="Nombre del CV (solo para ti)">
          {(id) => (
            <Input
              id={id}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. CV Marketing 2026"
              maxLength={120}
              onKeyDown={(e) => e.key === "Enter" && create()}
            />
          )}
        </Field>
        <div>
          <span className="mb-1.5 block text-[12.5px] font-medium text-stone-600">Contenido inicial</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["blank", "En blanco", "Con tu nombre y correo"],
                ["sample", "Con ejemplo", "Datos de muestra editables"],
              ] as const
            ).map(([value, label, hint]) => (
              <button
                key={value}
                type="button"
                onClick={() => setMode(value)}
                className={clsx(
                  "rounded-lg border px-3 py-2 text-left transition",
                  mode === value ? "border-ink bg-ink/[0.03] ring-1 ring-ink" : "border-line hover:border-stone-300",
                )}
              >
                <span className="block text-sm font-medium">{label}</span>
                <span className="block text-xs text-stone-500">{hint}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-6 mb-3 text-[12.5px] font-medium text-stone-600">Plantilla</p>
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {TEMPLATE_META.map((t) => (
          <button key={t.id} type="button" onClick={() => setTemplate(t.id)} className="group text-left">
            <div
              className={clsx(
                "overflow-hidden rounded-md ring-1 transition",
                template === t.id ? "ring-2 ring-gold ring-offset-2" : "ring-black/10 group-hover:ring-stone-400",
              )}
            >
              <TemplateThumb template={t.id} />
            </div>
            <span className={clsx("mt-2 block text-xs font-medium", template === t.id ? "text-gold-dark" : "text-stone-600")}>
              {t.name}
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

function RenameModal({ resume, onClose }: { resume: ResumeSummary | null; onClose: () => void }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastId, setLastId] = useState<string | null>(null);
  if (resume && resume.id !== lastId) {
    setLastId(resume.id);
    setTitle(resume.title);
  }

  async function save() {
    if (!resume) return;
    setLoading(true);
    try {
      await api(`/api/resumes/${resume.id}`, "PUT", { title });
      toast("Nombre actualizado");
      onClose();
      router.refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      open={!!resume}
      onClose={onClose}
      size="sm"
      title="Cambiar nombre"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={save} loading={loading}>
            Guardar
          </Button>
        </>
      }
    >
      <Field label="Nombre del CV">
        {(id) => (
          <Input id={id} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && save()} />
        )}
      </Field>
    </Modal>
  );
}

function DeleteModal({ resume, onClose }: { resume: ResumeSummary | null; onClose: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function remove() {
    if (!resume) return;
    setLoading(true);
    try {
      await api(`/api/resumes/${resume.id}`, "DELETE");
      toast("CV eliminado");
      onClose();
      router.refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      open={!!resume}
      onClose={onClose}
      size="sm"
      title="¿Eliminar este CV?"
      description={
        <>
          Se eliminará <strong className="text-ink">{resume?.title}</strong> de forma permanente. Esta acción no se puede deshacer.
        </>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} data-autofocus>
            Cancelar
          </Button>
          <Button variant="danger" onClick={remove} loading={loading}>
            Eliminar
          </Button>
        </>
      }
    />
  );
}
