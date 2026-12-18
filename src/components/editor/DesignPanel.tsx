"use client";

import clsx from "clsx";
import { Check, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { TemplateThumb } from "@/components/preview/TemplateThumb";
import { Button, Field, Segmented, Select, Slider, Switch } from "@/components/ui";
import { ACCENT_PRESETS } from "@/resume/defaults";
import { FONTS, fontFaceCss, fontUrl, getFont } from "@/resume/fonts";
import { isHexColor } from "@/resume/normalize";
import { getTemplateMeta, TEMPLATE_META } from "@/resume/templates/meta";
import type { ResumeSettings, TemplateId } from "@/resume/types";
import type { EditorActions } from "./useEditorDoc";

const PAIRINGS: { name: string; heading: string; body: string }[] = [
  { name: "Clásica moderna", heading: "playfair-display", body: "lato" },
  { name: "Corporativa", heading: "montserrat", body: "inter" },
  { name: "Académica", heading: "eb-garamond", body: "source-serif-4" },
  { name: "Cálida", heading: "lora", body: "nunito-sans" },
  { name: "Ejecutiva", heading: "raleway", body: "open-sans" },
  { name: "Minimalista", heading: "dm-sans", body: "dm-sans" },
  { name: "Editorial", heading: "cormorant-garamond", body: "montserrat" },
  { name: "Sobria", heading: "merriweather", body: "work-sans" },
];

// @font-face de todas las fuentes para previsualizar los nombres (se cargan solo al usarse)
const ALL_FONTS_CSS = fontFaceCss(
  FONTS.map((f) => f.id),
  fontUrl,
);

const DATE_FORMATS = [
  { value: "short", label: "Ene 2024" },
  { value: "long", label: "Enero 2024" },
  { value: "numeric", label: "01/2024" },
  { value: "year", label: "2024" },
] as const;

function Group({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="border-b border-line px-5 py-5 last:border-b-0">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-[11.5px] font-semibold tracking-[0.12em] text-stone-500 uppercase">{title}</h3>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function DesignPanel({ settings, actions }: { settings: ResumeSettings; actions: EditorActions }) {
  const s = settings;
  const set = actions.setSettings;
  const meta = getTemplateMeta(s.template);

  function chooseTemplate(id: TemplateId) {
    set((prev) =>
      prev.keepStyleOnTemplateChange ? { ...prev, template: id } : { ...prev, ...getTemplateMeta(id).style, template: id },
    );
  }

  return (
    <div>
      <style>{ALL_FONTS_CSS}</style>
      <Group
        title="Plantilla"
        action={
          <button
            type="button"
            onClick={() => set((prev) => ({ ...prev, ...meta.style }))}
            className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-ink"
            title="Restablecer colores y fuentes de la plantilla"
          >
            <RotateCcw className="size-3" /> Estilo original
          </button>
        }
      >
        <div className="grid grid-cols-3 gap-3">
          {TEMPLATE_META.map((t) => {
            const active = t.id === s.template;
            return (
              <button key={t.id} type="button" onClick={() => chooseTemplate(t.id)} className="group text-left" aria-pressed={active}>
                <div
                  className={clsx(
                    "relative overflow-hidden rounded-md ring-1 transition",
                    active ? "ring-2 ring-gold ring-offset-2" : "ring-black/10 group-hover:ring-stone-400",
                  )}
                >
                  <TemplateThumb template={t.id} />
                  {active ? (
                    <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-gold text-white shadow">
                      <Check className="size-3" />
                    </span>
                  ) : null}
                </div>
                <span className={clsx("mt-1.5 block text-xs font-medium", active ? "text-gold-dark" : "text-stone-600")}>{t.name}</span>
              </button>
            );
          })}
        </div>
        <Switch
          checked={s.keepStyleOnTemplateChange}
          onChange={(v) => set({ keepStyleOnTemplateChange: v })}
          label="Conservar mis colores y fuentes"
          description="Al cambiar de plantilla no se aplicará su estilo sugerido."
        />
      </Group>

      <Group title="Color principal">
        <div className="flex flex-wrap gap-2">
          {ACCENT_PRESETS.map((c) => (
            <button
              key={c.value}
              type="button"
              title={c.name}
              aria-label={c.name}
              onClick={() => set({ accent: c.value }, "accent")}
              className={clsx(
                "grid size-8 place-items-center rounded-full ring-offset-2 transition hover:scale-110",
                s.accent === c.value && "ring-2 ring-ink",
              )}
              style={{ background: c.value }}
            >
              {s.accent === c.value ? <Check className="size-3.5 text-white" /> : null}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <label className="relative size-9 shrink-0 overflow-hidden rounded-full ring-1 ring-black/10" title="Color personalizado">
            <input
              type="color"
              value={s.accent}
              onChange={(e) => set({ accent: e.target.value }, "accent")}
              className="absolute -inset-2 size-[calc(100%+16px)]"
              aria-label="Color personalizado"
            />
          </label>
          <input
            value={s.accent}
            onChange={(e) => {
              const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
              if (isHexColor(v)) set({ accent: v.toLowerCase() }, "accent");
            }}
            maxLength={7}
            aria-label="Código de color hexadecimal"
            className="h-9 w-28 rounded-lg border border-line px-3 font-mono text-[13px] uppercase outline-none focus:border-ink/40"
          />
          <span className="text-xs text-stone-500">Personalizado</span>
        </div>
      </Group>

      <Group title="Tipografía">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Títulos">
            {(id) => (
              <Select id={id} value={s.headingFont} onChange={(e) => set({ headingFont: e.target.value })}>
                <FontOptions />
              </Select>
            )}
          </Field>
          <Field label="Texto">
            {(id) => (
              <Select id={id} value={s.bodyFont} onChange={(e) => set({ bodyFont: e.target.value })}>
                <FontOptions />
              </Select>
            )}
          </Field>
        </div>
        <div>
          <p className="mb-2 text-[12.5px] font-medium text-stone-600">Combinaciones sugeridas</p>
          <div className="grid grid-cols-2 gap-2">
            {PAIRINGS.map((p) => {
              const active = s.headingFont === p.heading && s.bodyFont === p.body;
              return (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => set({ headingFont: p.heading, bodyFont: p.body })}
                  className={clsx(
                    "rounded-lg border px-3 py-2 text-left transition",
                    active ? "border-ink bg-ink/[0.03] ring-1 ring-ink" : "border-line hover:border-stone-300",
                  )}
                >
                  <span className="block truncate text-[15px] font-semibold" style={{ fontFamily: `"${getFont(p.heading).name}"` }}>
                    {getFont(p.heading).name}
                  </span>
                  <span className="block truncate text-xs text-stone-500" style={{ fontFamily: `"${getFont(p.body).name}"` }}>
                    {p.name} · {getFont(p.body).name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Group>

      <Group title="Tamaño y espaciado">
        <Slider label="Tamaño del texto" value={s.fontSize} min={8.5} max={12} step={0.25} onChange={(v) => set({ fontSize: v }, "fontSize")} format={(v) => `${v.toFixed(2).replace(/\.?0+$/, "")} pt`} />
        <Slider label="Interlineado" value={s.lineHeight} min={1.2} max={1.8} step={0.05} onChange={(v) => set({ lineHeight: v }, "lineHeight")} format={(v) => v.toFixed(2)} />
        <Slider label="Espacio entre secciones" value={s.spacing} min={0.6} max={1.6} step={0.05} onChange={(v) => set({ spacing: v }, "spacing")} format={(v) => `${Math.round(v * 100)} %`} />
        <Slider label="Márgenes" value={s.margin} min={8} max={24} step={1} onChange={(v) => set({ margin: v }, "margin")} format={(v) => `${v} mm`} />
      </Group>

      <Group title="Títulos de sección">
        <Segmented
          ariaLabel="Estilo de los títulos"
          value={s.headingStyle}
          onChange={(v) => set({ headingStyle: v })}
          options={[
            { value: "line", label: "Línea" },
            { value: "short", label: "Subrayado" },
            { value: "bar", label: "Barra" },
            { value: "plain", label: "Simple" },
          ]}
        />
        <Switch checked={s.uppercaseHeadings} onChange={(v) => set({ uppercaseHeadings: v })} label="Mayúsculas" />
      </Group>

      <Group title="Foto">
        {!meta.photo ? (
          <p className="rounded-lg bg-stone-100 px-3 py-2 text-xs text-stone-600">
            La plantilla {meta.name} no muestra foto para maximizar la compatibilidad con sistemas ATS.
          </p>
        ) : null}
        <Switch checked={s.photo.show} onChange={(v) => set({ photo: { ...s.photo, show: v } })} label="Mostrar foto" />
        <div className={clsx("space-y-4", (!s.photo.show || !meta.photo) && "pointer-events-none opacity-50")}>
          <Segmented
            ariaLabel="Forma de la foto"
            value={s.photo.shape}
            onChange={(v) => set({ photo: { ...s.photo, shape: v } })}
            options={[
              { value: "circle", label: "Círculo" },
              { value: "rounded", label: "Redondeada" },
              { value: "square", label: "Cuadrada" },
            ]}
          />
          <Slider label="Tamaño" value={s.photo.size} min={22} max={46} step={1} onChange={(v) => set({ photo: { ...s.photo, size: v } }, "photoSize")} format={(v) => `${v} mm`} />
          <Switch checked={s.photo.grayscale} onChange={(v) => set({ photo: { ...s.photo, grayscale: v } })} label="Blanco y negro" />
          <Switch checked={s.photo.border} onChange={(v) => set({ photo: { ...s.photo, border: v } })} label="Borde" />
        </div>
      </Group>

      <Group title="Habilidades e idiomas">
        <Segmented
          ariaLabel="Cómo mostrar el nivel"
          value={s.skillStyle}
          onChange={(v) => set({ skillStyle: v })}
          options={[
            { value: "bars", label: "Barras" },
            { value: "dots", label: "Puntos" },
            { value: "text", label: "Texto" },
            { value: "tags", label: "Etiquetas" },
          ]}
        />
      </Group>

      <Group title="Formato">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Fechas">
            {(id) => (
              <Select id={id} value={s.dateFormat} onChange={(e) => set({ dateFormat: e.target.value as ResumeSettings["dateFormat"] })}>
                {DATE_FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Tamaño de página">
            {(id) => (
              <Select id={id} value={s.pageSize} onChange={(e) => set({ pageSize: e.target.value as ResumeSettings["pageSize"] })}>
                <option value="A4">A4 (210 × 297 mm)</option>
                <option value="Letter">Carta (8,5 × 11 in)</option>
              </Select>
            )}
          </Field>
        </div>
        <div>
          <p className="mb-1.5 text-[12.5px] font-medium text-stone-600">Idioma de los títulos del CV</p>
          <Segmented
            ariaLabel="Idioma del CV"
            value={s.language}
            onChange={(v) => set({ language: v })}
            options={[
              { value: "es", label: "Español" },
              { value: "en", label: "English" },
            ]}
          />
        </div>
        {meta.layout === "sidebar" ? (
          <div>
            <p className="mb-1.5 text-[12.5px] font-medium text-stone-600">Columna lateral</p>
            <Segmented
              ariaLabel="Posición de la columna lateral"
              value={s.sidebarPosition}
              onChange={(v) => set({ sidebarPosition: v })}
              options={[
                { value: "left", label: "Izquierda" },
                { value: "right", label: "Derecha" },
              ]}
            />
          </div>
        ) : null}
        <Switch checked={s.showIcons} onChange={(v) => set({ showIcons: v })} label="Íconos en los datos de contacto" />
      </Group>

      <div className="px-5 pb-8">
        <Button
          variant="secondary"
          className="w-full"
          onClick={() =>
            set((prev) => ({
              ...prev,
              ...meta.style,
              fontSize: 10,
              lineHeight: 1.45,
              spacing: 1,
              margin: 14,
              headingStyle: meta.style.headingStyle,
            }))
          }
        >
          <RotateCcw className="size-4" /> Restablecer diseño
        </Button>
      </div>
    </div>
  );
}

function FontOptions() {
  return (
    <>
      <optgroup label="Sin serifa">
        {FONTS.filter((f) => f.category === "sans").map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </optgroup>
      <optgroup label="Con serifa">
        {FONTS.filter((f) => f.category === "serif").map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </optgroup>
    </>
  );
}
