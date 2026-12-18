"use client";

import clsx from "clsx";
import { ChevronDown, IdCard, Plus, Trash2, UserRound } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button, Field, Input, Label, Modal, Segmented } from "@/components/ui";
import { uid } from "@/resume/defaults";
import { SECTION_META, SECTION_TYPES, SINGLETON_SECTIONS } from "@/resume/sections";
import type { ResumeData, ResumeSettings, SectionType } from "@/resume/types";
import { SECTION_ICONS } from "./icons";
import { PhotoField } from "./PhotoField";
import { SectionCard } from "./SectionCard";
import type { EditorActions } from "./useEditorDoc";

interface Props {
  data: ResumeData;
  settings: ResumeSettings;
  actions: EditorActions;
  photoSrc: string | null;
  setPhotoSrc: (src: string | null) => void;
  twoColumns: boolean;
}

export function ContentPanel({ data, settings, actions, photoSrc, setPhotoSrc, twoColumns }: Props) {
  const [adding, setAdding] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const available = SECTION_TYPES.filter(
    (t) => !(SINGLETON_SECTIONS.includes(t) && data.sections.some((s) => s.type === t)),
  );

  function add(type: SectionType) {
    const id = actions.addSection(type);
    setOpenSection(id);
    setAdding(false);
  }

  return (
    <div className="space-y-3 p-4 sm:p-5">
      <BasicsCard data={data} settings={settings} actions={actions} photoSrc={photoSrc} setPhotoSrc={setPhotoSrc} />

      {data.sections.map((section, index) => (
        <SectionCard
          key={section.id}
          section={section}
          data={data}
          settings={settings}
          actions={actions}
          isFirst={index === 0}
          isLast={index === data.sections.length - 1}
          twoColumns={twoColumns}
          open={openSection === section.id}
          onToggle={() => setOpenSection((cur) => (cur === section.id ? null : section.id))}
        />
      ))}

      <button
        type="button"
        onClick={() => setAdding(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-300 py-4 text-sm font-medium text-stone-500 transition hover:border-gold hover:bg-gold-soft/30 hover:text-gold-dark"
      >
        <Plus className="size-4" /> Añadir sección
      </button>

      <Modal open={adding} onClose={() => setAdding(false)} size="lg" title="Añadir sección" description="Elige qué quieres incluir en tu CV.">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {available.map((type) => {
            const Icon = SECTION_ICONS[type];
            const used = data.sections.some((s) => s.type === type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => add(type)}
                className="flex items-center gap-3 rounded-xl border border-line p-3 text-left transition hover:border-gold hover:bg-gold-soft/30"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-stone-100 text-ink-soft">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{SECTION_META[type].label}</span>
                  {used ? <span className="block text-[11px] text-stone-400">Añadir otra</span> : null}
                </span>
              </button>
            );
          })}
        </div>
      </Modal>
    </div>
  );
}

/* --------------------------- Datos personales --------------------------- */

function Collapsible({
  title,
  icon,
  defaultOpen = true,
  children,
}: {
  title: string;
  icon: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-xl border border-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]">
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left" aria-expanded={open}>
        <span className="grid size-8 place-items-center rounded-lg bg-ink text-white">{icon}</span>
        <span className="flex-1 text-[15px] font-semibold">{title}</span>
        <ChevronDown className={clsx("size-4 text-stone-400 transition-transform", open && "rotate-180")} />
      </button>
      {open ? <div className="border-t border-line px-4 pt-4 pb-5">{children}</div> : null}
    </section>
  );
}

function BasicsCard({
  data,
  settings,
  actions,
  photoSrc,
  setPhotoSrc,
}: {
  data: ResumeData;
  settings: ResumeSettings;
  actions: EditorActions;
  photoSrc: string | null;
  setPhotoSrc: (src: string | null) => void;
}) {
  const b = data.basics;
  const text = (key: keyof typeof b, label: string, placeholder?: string, type = "text", className?: string) => (
    <Field label={label} className={className}>
      {(id) => (
        <Input
          id={id}
          type={type}
          value={(b[key] as string) ?? ""}
          placeholder={placeholder}
          onChange={(e) => actions.setBasics({ [key]: e.target.value }, `basics.${key}`)}
        />
      )}
    </Field>
  );

  return (
    <Collapsible title="Datos personales" icon={<UserRound className="size-4" />}>
      <PhotoField
        photoSrc={photoSrc}
        onUploaded={(photoId, url) => {
          setPhotoSrc(url);
          actions.setBasics({ photoId });
        }}
        onRemove={() => {
          setPhotoSrc(null);
          actions.setBasics({ photoId: null });
        }}
      />
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4">
        {text("firstName", "Nombre", "Ej. Laura")}
        {text("lastName", "Apellidos", "Ej. Gómez Ruiz")}
        {text("headline", "Puesto o titular", "Ej. Ingeniera de Software Senior", "text", "col-span-2")}
        {text("email", "Correo electrónico", "tu@correo.com", "email")}
        {text("phone", "Teléfono", "+34 600 000 000", "tel")}
        {text("location", "Ubicación", "Ciudad, país", "text", "col-span-2")}
        {text("website", "Sitio web", "tusitio.com")}
        {text("linkedin", "LinkedIn", "linkedin.com/in/usuario")}
        {text("github", "GitHub / portafolio", "github.com/usuario", "text", "col-span-2")}
      </div>

      <PersonalDetails data={data} settings={settings} actions={actions} />
    </Collapsible>
  );
}

/** Datos habituales en los CV (sobre todo en convocatorias públicas), con un ejemplo de formato. */
const PERSONAL_PRESETS = [
  { label: "DNI", placeholder: "Ej. 12345678" },
  { label: "Fecha de nacimiento", placeholder: "Ej. 23/01/2003" },
  { label: "Nacionalidad", placeholder: "Ej. Peruana" },
  { label: "Estado civil", placeholder: "Ej. Soltero" },
  { label: "Domicilio", placeholder: "Ej. Jr. Los Pinos 123, Lima" },
  { label: "RUC", placeholder: "Ej. 10123456789" },
  { label: "Licencia de conducir", placeholder: "Ej. A-I" },
  { label: "Colegiatura", placeholder: "Ej. CIP N.° 123456" },
];
const MAX_PERSONAL = 12;

function PersonalDetails({ data, settings, actions }: { data: ResumeData; settings: ResumeSettings; actions: EditorActions }) {
  const extra = data.basics.extra;
  const used = new Set(extra.map((x) => x.label.trim().toLowerCase()));
  const suggestions = PERSONAL_PRESETS.filter((p) => !used.has(p.label.toLowerCase()));
  const full = extra.length >= MAX_PERSONAL;

  function add(label: string) {
    const id = uid();
    actions.setBasics({ extra: [...extra, { id, label, value: "" }] });
    // Tras pintarse la fila nueva, el cursor va directo a su valor (o a la etiqueta si es «Otro»)
    requestAnimationFrame(() => {
      const row = document.getElementById(`pd-${id}`);
      ((label ? row : row?.parentElement?.querySelector("input")) as HTMLInputElement | null)?.focus();
    });
  }

  return (
    <div className="mt-6 rounded-xl border border-line bg-stone-50/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <IdCard className="mt-0.5 size-4 shrink-0 text-gold-dark" />
          <div>
            <p className="text-[13px] font-semibold text-ink">Datos de identificación</p>
            <p className="text-xs text-stone-500">DNI, fecha de nacimiento, nacionalidad… Solo aparecen los que añadas.</p>
          </div>
        </div>
        <Button size="sm" variant="secondary" onClick={() => add("")} disabled={full}>
          <Plus className="size-3.5" /> Otro
        </Button>
      </div>

      {suggestions.length && !full ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {suggestions.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => add(p.label)}
              className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-xs font-medium text-ink-soft transition hover:border-gold hover:text-gold-dark"
            >
              <Plus className="size-3" /> {p.label}
            </button>
          ))}
        </div>
      ) : null}

      {extra.length ? (
        <div className="mt-3 space-y-2">
          {extra.map((x) => {
            const preset = PERSONAL_PRESETS.find((p) => p.label.toLowerCase() === x.label.trim().toLowerCase());
            return (
              <div key={x.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
                <Input
                  aria-label="Dato"
                  placeholder="Dato (ej. DNI)"
                  value={x.label}
                  onChange={(e) =>
                    actions.setBasics(
                      { extra: extra.map((y) => (y.id === x.id ? { ...y, label: e.target.value } : y)) },
                      `extra.${x.id}.label`,
                    )
                  }
                />
                <Input
                  id={`pd-${x.id}`}
                  aria-label={x.label ? `Valor de ${x.label}` : "Valor"}
                  placeholder={preset?.placeholder ?? "Valor"}
                  value={x.value}
                  onChange={(e) =>
                    actions.setBasics(
                      { extra: extra.map((y) => (y.id === x.id ? { ...y, value: e.target.value } : y)) },
                      `extra.${x.id}.value`,
                    )
                  }
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="mt-1"
                  aria-label={x.label ? `Quitar ${x.label}` : "Quitar dato"}
                  onClick={() => actions.setBasics({ extra: extra.filter((y) => y.id !== x.id) })}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            );
          })}
        </div>
      ) : null}

      {extra.length ? (
        <div className="mt-4 border-t border-line pt-4">
          <Label>Mostrar en el CV</Label>
          <Segmented
            ariaLabel="Dónde mostrar los datos de identificación"
            value={settings.personalDetails}
            onChange={(personalDetails) => actions.setSettings({ personalDetails })}
            options={[
              { value: "contact", label: "Junto al contacto" },
              { value: "section", label: "Sección «Datos personales»" },
            ]}
          />
          <p className="mt-2 text-xs leading-relaxed text-stone-500">
            Incluye el DNI y el domicilio solo si la convocatoria los pide. Si activas el enlace público, también se verán allí.
          </p>
        </div>
      ) : null}
    </div>
  );
}
