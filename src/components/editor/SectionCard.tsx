"use client";

import clsx from "clsx";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Columns2,
  Copy,
  Eye,
  EyeOff,
  FileStack,
  MoreVertical,
  PenLine,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { Button, Field, Input, Menu, Modal, Textarea } from "@/components/ui";
import { formatRange } from "@/resume/format";
import { CV_STRINGS } from "@/resume/i18n";
import { SECTION_META, type FieldDef } from "@/resume/sections";
import type { ResumeData, ResumeItem, ResumeSection, ResumeSettings } from "@/resume/types";
import { SECTION_ICONS } from "./icons";
import { MonthPicker } from "./MonthPicker";
import type { EditorActions } from "./useEditorDoc";

interface Props {
  section: ResumeSection;
  data: ResumeData;
  settings: ResumeSettings;
  actions: EditorActions;
  isFirst: boolean;
  isLast: boolean;
  twoColumns: boolean;
  open: boolean;
  onToggle: () => void;
}

function IconButton({
  label,
  onClick,
  children,
  disabled,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="grid size-7 place-items-center rounded-md text-stone-400 transition hover:bg-stone-100 hover:text-ink disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

export function SectionCard({ section, data, settings, actions, isFirst, isLast, twoColumns, open, onToggle }: Props) {
  const meta = SECTION_META[section.type];
  const Icon = SECTION_ICONS[section.type];
  const defaultTitle = CV_STRINGS[settings.language].sections[section.type];
  const title = section.title.trim() || defaultTitle;
  const [renaming, setRenaming] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const count = meta.kind === "summary" ? null : section.items.length;

  return (
    <section
      className={clsx(
        "rounded-xl border bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)] transition-colors",
        open ? "border-stone-300" : "border-line",
        !section.visible && "opacity-60",
      )}
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={onToggle}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && e.target === e.currentTarget && (e.preventDefault(), onToggle())}
        className="flex cursor-pointer items-center gap-3 px-4 py-3 select-none"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-stone-100 text-ink-soft">
          <Icon className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-[15px] font-semibold">{title}</span>
            {count !== null ? (
              <span className="rounded-full bg-stone-100 px-1.5 text-[11px] font-medium text-stone-500 tabular-nums">{count}</span>
            ) : null}
          </span>
          <span className="flex items-center gap-2 text-[11.5px] text-stone-400">
            {!section.visible ? <span>Oculta</span> : null}
            {twoColumns ? <span>{section.column === "side" ? "Columna lateral" : "Columna principal"}</span> : null}
            {section.pageBreakBefore ? <span>Nueva página</span> : null}
          </span>
        </span>
        <div className="flex items-center">
          <IconButton label={section.visible ? "Ocultar sección" : "Mostrar sección"} onClick={() => actions.updateSection(section.id, { visible: !section.visible })}>
            {section.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          </IconButton>
          <IconButton label="Subir sección" disabled={isFirst} onClick={() => actions.moveSection(section.id, -1)}>
            <ArrowUp className="size-4" />
          </IconButton>
          <IconButton label="Bajar sección" disabled={isLast} onClick={() => actions.moveSection(section.id, 1)}>
            <ArrowDown className="size-4" />
          </IconButton>
          <Menu
            label="Más opciones de la sección"
            trigger={
              <span className="grid size-7 cursor-pointer place-items-center rounded-md text-stone-400 hover:bg-stone-100 hover:text-ink">
                <MoreVertical className="size-4" />
              </span>
            }
            items={[
              { label: "Cambiar título", icon: PenLine, onSelect: () => setRenaming(true) },
              ...(twoColumns
                ? [
                    {
                      label: section.column === "side" ? "Mover a columna principal" : "Mover a columna lateral",
                      icon: Columns2,
                      onSelect: () => actions.updateSection(section.id, { column: section.column === "side" ? "main" : "side" }),
                    },
                  ]
                : []),
              {
                label: section.pageBreakBefore ? "Quitar salto de página" : "Empezar en nueva página",
                icon: FileStack,
                onSelect: () => actions.updateSection(section.id, { pageBreakBefore: !section.pageBreakBefore }),
              },
              "separator",
              { label: "Eliminar sección", icon: Trash2, danger: true, onSelect: () => setConfirmDelete(true) },
            ]}
          />
          <ChevronDown className={clsx("ml-1 size-4 text-stone-400 transition-transform", open && "rotate-180")} />
        </div>
      </div>

      {open ? (
        <div className="border-t border-line px-4 pt-4 pb-4">
          {meta.kind === "summary" ? (
            <Field
              label="Resumen profesional"
              hint="2–4 frases sobre tu experiencia, especialidad y lo que aportas. Admite **negrita** y viñetas con «- »."
            >
              {(id) => (
                <Textarea
                  id={id}
                  rows={6}
                  value={data.basics.summary}
                  placeholder="Profesional con X años de experiencia en…"
                  onChange={(e) => actions.setBasics({ summary: e.target.value }, "basics.summary")}
                />
              )}
            </Field>
          ) : meta.kind === "entries" ? (
            <EntriesEditor section={section} settings={settings} actions={actions} />
          ) : (
            <CompactEditor section={section} actions={actions} />
          )}
        </div>
      ) : null}

      <RenameModal
        open={renaming}
        current={section.title}
        placeholder={defaultTitle}
        onClose={() => setRenaming(false)}
        onSave={(value) => {
          actions.updateSection(section.id, { title: value });
          setRenaming(false);
        }}
      />
      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        size="sm"
        title="¿Eliminar sección?"
        description={`Se eliminará «${title}» con todo su contenido. Puedes deshacerlo con Ctrl+Z.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(false)} data-autofocus>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmDelete(false);
                actions.removeSection(section.id);
              }}
            >
              Eliminar
            </Button>
          </>
        }
      />
    </section>
  );
}

function RenameModal({
  open,
  current,
  placeholder,
  onClose,
  onSave,
}: {
  open: boolean;
  current: string;
  placeholder: string;
  onClose: () => void;
  onSave: (value: string) => void;
}) {
  const [value, setValue] = useState(current);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setValue(current);
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title="Título de la sección"
      description="Déjalo vacío para usar el título por defecto."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={() => onSave(value.trim())}>Guardar</Button>
        </>
      }
    >
      <Input value={value} placeholder={placeholder} maxLength={80} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onSave(value.trim())} aria-label="Título" />
    </Modal>
  );
}

/* ------------------------- Secciones con entradas ------------------------- */

function EntriesEditor({ section, settings, actions }: { section: ResumeSection; settings: ResumeSettings; actions: EditorActions }) {
  const meta = SECTION_META[section.type];
  const [openItem, setOpenItem] = useState<string | null>(() =>
    section.items.length === 1 && !section.items[0].title ? section.items[0].id : null,
  );

  return (
    <div className="space-y-2">
      {section.items.length === 0 ? <p className="py-2 text-center text-sm text-stone-400">Aún no hay elementos en esta sección.</p> : null}
      {section.items.map((item, i) => (
        <ItemCard
          key={item.id}
          item={item}
          section={section}
          settings={settings}
          actions={actions}
          isFirst={i === 0}
          isLast={i === section.items.length - 1}
          open={openItem === item.id}
          onToggle={() => setOpenItem((cur) => (cur === item.id ? null : item.id))}
        />
      ))}
      <Button
        variant="secondary"
        size="sm"
        className="mt-1 w-full"
        onClick={() => setOpenItem(actions.addItem(section.id))}
      >
        <Plus className="size-3.5" /> {meta.addLabel}
      </Button>
    </div>
  );
}

function ItemCard({
  item,
  section,
  settings,
  actions,
  isFirst,
  isLast,
  open,
  onToggle,
}: {
  item: ResumeItem;
  section: ResumeSection;
  settings: ResumeSettings;
  actions: EditorActions;
  isFirst: boolean;
  isLast: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const meta = SECTION_META[section.type];
  const set = (patch: Partial<ResumeItem>, field?: string) =>
    actions.updateItem(section.id, item.id, patch, field ? `item.${item.id}.${field}` : undefined);

  const heading = [item.title, item.subtitle].filter((s) => s.trim()).join(" · ") || "(Sin título)";
  const dates = meta.dateRange
    ? formatRange(item.startDate, item.endDate, item.current, "short", settings.language)
    : meta.singleDate
      ? item.date.split("-")[0]
      : "";

  const renderField = (f: FieldDef) => (
    <Field key={f.key} label={f.label} className={f.wide ? "col-span-2" : undefined} hint={f.key === "description" ? meta.descriptionHint : undefined}>
      {(id) =>
        f.key === "description" ? (
          <Textarea
            id={id}
            rows={5}
            value={item.description}
            placeholder={f.placeholder}
            onChange={(e) => set({ description: e.target.value }, "description")}
          />
        ) : (
          <Input
            id={id}
            value={String(item[f.key] ?? "")}
            placeholder={f.placeholder}
            onChange={(e) => set({ [f.key]: e.target.value }, f.key)}
          />
        )
      }
    </Field>
  );

  const before = meta.fields.filter((f) => f.key !== "description");
  const description = meta.fields.find((f) => f.key === "description");

  return (
    <div className={clsx("rounded-lg border bg-cream/60", open ? "border-stone-300" : "border-line", !item.visible && "opacity-60")}>
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={onToggle}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && e.target === e.currentTarget && (e.preventDefault(), onToggle())}
        className="flex cursor-pointer items-center gap-2 py-2 pr-2 pl-3 select-none"
      >
        <div className="min-w-0 flex-1">
          <p className={clsx("truncate text-[13.5px] font-medium", heading === "(Sin título)" ? "text-stone-400 italic" : "text-ink")}>{heading}</p>
          {dates ? <p className="text-[11.5px] text-stone-500">{dates}</p> : null}
        </div>
        <IconButton label={item.visible ? "Ocultar en el CV" : "Mostrar en el CV"} onClick={() => set({ visible: !item.visible })}>
          {item.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
        </IconButton>
        <IconButton label="Subir" disabled={isFirst} onClick={() => actions.moveItem(section.id, item.id, -1)}>
          <ArrowUp className="size-3.5" />
        </IconButton>
        <IconButton label="Bajar" disabled={isLast} onClick={() => actions.moveItem(section.id, item.id, 1)}>
          <ArrowDown className="size-3.5" />
        </IconButton>
        <IconButton label="Duplicar" onClick={() => actions.duplicateItem(section.id, item.id)}>
          <Copy className="size-3.5" />
        </IconButton>
        <IconButton label="Eliminar" onClick={() => actions.removeItem(section.id, item.id)}>
          <Trash2 className="size-3.5" />
        </IconButton>
      </div>
      {open ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-4 border-t border-line bg-white px-3 pt-3.5 pb-4">
          {before.map(renderField)}
          {meta.dateRange ? (
            <>
              <MonthPicker label="Inicio" value={item.startDate} onChange={(v) => set({ startDate: v })} />
              <MonthPicker label="Fin" value={item.endDate} disabled={item.current} onChange={(v) => set({ endDate: v })} />
              <label className="col-span-2 -mt-1 flex cursor-pointer items-center gap-2 text-[13px] text-stone-600">
                <input
                  type="checkbox"
                  checked={item.current}
                  onChange={(e) => set({ current: e.target.checked })}
                  className="size-4 rounded accent-ink"
                />
                {section.type === "education" ? "Actualmente estudio aquí" : "Actualmente en curso"}
              </label>
            </>
          ) : null}
          {meta.singleDate ? <MonthPicker label="Fecha" value={item.date} onChange={(v) => set({ date: v })} /> : null}
          {description ? renderField(description) : null}
        </div>
      ) : null}
    </div>
  );
}

/* --------------------- Habilidades, idiomas e intereses --------------------- */

function LevelPicker({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label={`Nivel de ${label || "habilidad"}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          title={`Nivel ${n} de 5`}
          onClick={() => onChange(value === n ? 0 : n)}
          className={clsx(
            "size-3.5 rounded-full transition",
            n <= value ? "bg-ink hover:bg-ink-soft" : "bg-stone-200 hover:bg-stone-300",
          )}
        />
      ))}
    </div>
  );
}

function CompactEditor({ section, actions }: { section: ResumeSection; actions: EditorActions }) {
  const meta = SECTION_META[section.type];
  const secondary = meta.fields.find((f) => f.key !== "title");
  const withLevel = meta.kind === "levels";

  return (
    <div>
      <div className="space-y-2">
        {section.items.map((item, i) => {
          const set = (patch: Partial<ResumeItem>, field?: string) =>
            actions.updateItem(section.id, item.id, patch, field ? `item.${item.id}.${field}` : undefined);
          return (
            <div key={item.id} className={clsx("rounded-lg border border-line bg-cream/60 p-2", !item.visible && "opacity-60")}>
              <div className="flex items-center gap-2">
                <Input
                  aria-label={meta.fields[0].label}
                  placeholder={meta.fields[0].placeholder ?? meta.fields[0].label}
                  value={item.title}
                  onChange={(e) => set({ title: e.target.value }, "title")}
                  className="h-9 flex-1"
                />
                {withLevel ? <LevelPicker value={item.level} onChange={(level) => set({ level })} label={item.title} /> : null}
                <div className="flex">
                  <IconButton label={item.visible ? "Ocultar" : "Mostrar"} onClick={() => set({ visible: !item.visible })}>
                    {item.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                  </IconButton>
                  <IconButton label="Subir" disabled={i === 0} onClick={() => actions.moveItem(section.id, item.id, -1)}>
                    <ArrowUp className="size-3.5" />
                  </IconButton>
                  <IconButton label="Bajar" disabled={i === section.items.length - 1} onClick={() => actions.moveItem(section.id, item.id, 1)}>
                    <ArrowDown className="size-3.5" />
                  </IconButton>
                  <IconButton label="Eliminar" onClick={() => actions.removeItem(section.id, item.id)}>
                    <X className="size-3.5" />
                  </IconButton>
                </div>
              </div>
              {secondary ? (
                <Input
                  aria-label={secondary.label}
                  placeholder={secondary.placeholder ?? secondary.label}
                  value={String(item[secondary.key] ?? "")}
                  onChange={(e) => set({ [secondary.key]: e.target.value }, secondary.key)}
                  className="mt-1.5 h-8 text-[13px]"
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <Button variant="secondary" size="sm" className="mt-2 w-full" onClick={() => actions.addItem(section.id)}>
        <Plus className="size-3.5" /> {meta.addLabel}
      </Button>
      {withLevel ? (
        <p className="mt-2 text-xs text-stone-500">
          Haz clic en los puntos para indicar el nivel (vuelve a pulsar para quitarlo). Elige cómo se muestra en Diseño.
        </p>
      ) : null}
    </div>
  );
}
