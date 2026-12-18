// Motor de render del CV: convierte datos + configuración en HTML y CSS.
// El mismo resultado se usa en la vista previa del editor (iframe) y en el PDF
// (Chrome headless), por lo que lo que el usuario ve es lo que descarga.
import { CV_STRINGS } from "./i18n";
import { contrastText, displayUrl, esc, formatDate, formatRange, richText, safeUrl, shade, tint } from "./format";
import { fontStack } from "./fonts";
import { ICONS, type IconName } from "./icons";
import { SECTION_META } from "./sections";
import { TEMPLATE_CSS } from "./templates/styles";
import { getTemplateMeta } from "./templates/meta";
import type { RenderMode, ResumeData, ResumeItem, ResumeSection, ResumeSettings } from "./types";

export interface RenderOptions {
  mode: RenderMode;
  /** URL o data: URL de la foto; null para no mostrarla */
  photoSrc?: string | null;
}

export interface RenderOutput {
  css: string;
  body: string;
  pageWidthMm: number;
  pageHeightMm: number;
}

interface Ctx {
  d: ResumeData;
  s: ResumeSettings;
  t: (typeof CV_STRINGS)["es"];
  photo: string | null;
}

export const PAGE_SIZES = {
  A4: { w: 210, h: 297 },
  Letter: { w: 215.9, h: 279.4 },
} as const;

/* ------------------------------------------------------------------ */
/* Piezas comunes                                                      */
/* ------------------------------------------------------------------ */

function sectionTitle(sec: ResumeSection, ctx: Ctx): string {
  return sec.title.trim() || ctx.t.sections[sec.type];
}

function nameHtml(ctx: Ctx): string {
  const { firstName, lastName } = ctx.d.basics;
  if (!firstName && !lastName) return "";
  return `<h1 class="name"><span class="first">${esc(firstName)}</span> <span class="last">${esc(lastName)}</span></h1>`;
}

function headlineHtml(ctx: Ctx): string {
  const h = ctx.d.basics.headline.trim();
  return h ? `<div class="headline">${esc(h)}</div>` : "";
}

function photoHtml(ctx: Ctx): string {
  if (!ctx.photo) return "";
  return `<div class="photo-wrap"><img class="photo" src="${esc(ctx.photo)}" alt=""></div>`;
}

interface ContactItem {
  icon: IconName;
  html: string;
}

function link(text: string, href: string | null): string {
  return href ? `<a href="${esc(href)}">${esc(text)}</a>` : esc(text);
}

/** Enlace a web: permite cortar la línea tras cada "/" en columnas estrechas. */
function webLink(raw: string): string {
  const href = safeUrl(raw);
  const text = esc(displayUrl(raw)).replace(/\//g, "/<wbr>");
  return href ? `<a href="${esc(href)}">${text}</a>` : text;
}

/** Correo: en columnas estrechas se corta antes de la "@" y no a mitad del dominio. */
function emailLink(raw: string): string {
  const href = safeUrl(raw, "email");
  const text = esc(raw).replace("@", "<wbr>@");
  return href ? `<a href="${esc(href)}">${text}</a>` : text;
}

function contactItems(ctx: Ctx): ContactItem[] {
  const b = ctx.d.basics;
  const items: ContactItem[] = [];
  if (b.email.trim()) items.push({ icon: "email", html: emailLink(b.email.trim()) });
  if (b.phone.trim()) items.push({ icon: "phone", html: link(b.phone.trim(), safeUrl(b.phone, "phone")) });
  if (b.location.trim()) items.push({ icon: "location", html: esc(b.location.trim()) });
  if (b.website.trim()) items.push({ icon: "website", html: webLink(b.website) });
  if (b.linkedin.trim()) items.push({ icon: "linkedin", html: webLink(b.linkedin) });
  if (b.github.trim()) items.push({ icon: "github", html: webLink(b.github) });
  // Datos personales con el contacto, salvo que vayan en su propia sección
  for (const x of ctx.s.personalDetails === "section" ? [] : b.extra) {
    if (!x.value.trim() && !x.label.trim()) continue;
    const label = x.label.trim() ? `<span class="c-label">${esc(x.label.trim())}:</span> ` : "";
    items.push({ icon: "info", html: `${label}${esc(x.value.trim())}` });
  }
  return items;
}

function contactList(ctx: Ctx, variant: "list" | "inline"): string {
  const items = contactItems(ctx);
  if (!items.length) return "";
  const li = items
    .map((c) => `<li>${ctx.s.showIcons ? ICONS[c.icon] : ""}<span>${c.html}</span></li>`)
    .join("");
  return `<ul class="contact contact-${variant}">${li}</ul>`;
}

/** Sección «Datos personales» (DNI, fecha de nacimiento…), si el usuario la eligió. */
function personalSection(ctx: Ctx): string {
  if (ctx.s.personalDetails !== "section") return "";
  const rows = ctx.d.basics.extra.filter((x) => x.label.trim() || x.value.trim());
  if (!rows.length) return "";
  const dl = rows.map((x) => `<div class="pd-row"><dt>${esc(x.label.trim())}</dt><dd>${esc(x.value.trim())}</dd></div>`).join("");
  return `<section class="sec sec-personal"><h2 class="sec-title"><span>${esc(ctx.t.personal)}</span></h2><div class="sec-body"><dl class="pd">${dl}</dl></div></section>`;
}

function contactSection(ctx: Ctx): string {
  const list = contactList(ctx, "list");
  if (!list) return "";
  return `<section class="sec sec-contact"><h2 class="sec-title"><span>${esc(ctx.t.contact)}</span></h2><div class="sec-body">${list}</div></section>`;
}

/* ------------------------------------------------------------------ */
/* Secciones                                                           */
/* ------------------------------------------------------------------ */

function entryHtml(item: ResumeItem, sec: ResumeSection, ctx: Ctx): string {
  const meta = SECTION_META[sec.type];
  const { dateFormat: fmt, language: lang } = ctx.s;
  const date = meta.dateRange
    ? formatRange(item.startDate, item.endDate, item.current, fmt, lang)
    : meta.singleDate
      ? formatDate(item.date, fmt, lang)
      : "";
  // Cada fecha se mantiene unida; el salto de línea solo puede ocurrir tras el guion
  const dateHtml = date
    .split(" – ")
    .map((part) => `<span class="nw">${esc(part)}</span>`)
    .join(" – ");

  const subParts: string[] = [];
  if (item.subtitle.trim()) subParts.push(`<span class="entry-org">${esc(item.subtitle.trim())}</span>`);
  if (item.levelLabel.trim() && sec.type !== "languages") subParts.push(`<span>${esc(item.levelLabel.trim())}</span>`);
  const url = safeUrl(item.url);
  if (url) subParts.push(`<a class="entry-link" href="${esc(url)}">${esc(displayUrl(item.url))}</a>`);
  if (item.email.trim()) subParts.push(link(item.email.trim(), safeUrl(item.email, "email")));
  if (item.phone.trim()) subParts.push(link(item.phone.trim(), safeUrl(item.phone, "phone")));

  const sub = subParts.length ? `<div class="entry-sub">${subParts.join('<span class="sep"> · </span>')}</div>` : "";
  const metaParts = [
    date ? `<div class="entry-date">${dateHtml}</div>` : "",
    item.location.trim() ? `<div class="entry-loc">${esc(item.location.trim())}</div>` : "",
  ].join("");
  const desc = item.description.trim() ? `<div class="entry-desc rich">${richText(item.description)}</div>` : "";
  const title = item.title.trim() ? `<h3 class="entry-title">${esc(item.title.trim())}</h3>` : "";

  return `<article class="entry"><div class="entry-head"><div class="entry-heading">${title}${sub}</div>${
    metaParts ? `<div class="entry-meta">${metaParts}</div>` : ""
  }</div>${desc}</article>`;
}

function levelLabelFor(item: ResumeItem, sec: ResumeSection, ctx: Ctx): string {
  if (item.levelLabel.trim()) return item.levelLabel.trim();
  if (ctx.s.skillStyle !== "text" || !item.level) return "";
  const list = sec.type === "languages" ? ctx.t.languageLevels : ctx.t.skillLevels;
  return list[item.level] ?? "";
}

function levelsHtml(items: ResumeItem[], sec: ResumeSection, ctx: Ctx): string {
  const style = ctx.s.skillStyle;
  if (style === "tags") {
    return `<ul class="tags">${items
      .map((i) => {
        const label = i.levelLabel.trim() ? ` <span class="tag-l">${esc(i.levelLabel.trim())}</span>` : "";
        return `<li class="tag">${esc(i.title)}${label}</li>`;
      })
      .join("")}</ul>`;
  }
  const lis = items
    .map((i) => {
      const label = levelLabelFor(i, sec, ctx);
      let gauge = "";
      if (i.level > 0 && style === "bars") {
        gauge = `<div class="lvl-bar"><i style="width:${i.level * 20}%"></i></div>`;
      } else if (i.level > 0 && style === "dots") {
        gauge = `<div class="lvl-dots">${[1, 2, 3, 4, 5].map((n) => `<i${n <= i.level ? ' class="on"' : ""}></i>`).join("")}</div>`;
      }
      const kw = i.keywords.trim() ? `<div class="lvl-kw">${esc(i.keywords.trim())}</div>` : "";
      return `<li class="lvl"><div class="lvl-row"><span class="lvl-name">${esc(i.title)}</span>${
        label ? `<span class="lvl-label">${esc(label)}</span>` : ""
      }</div>${gauge}${kw}</li>`;
    })
    .join("");
  return `<ul class="levels style-${style}">${lis}</ul>`;
}

function tagsHtml(items: ResumeItem[]): string {
  return `<ul class="tags">${items.map((i) => `<li class="tag">${esc(i.title)}</li>`).join("")}</ul>`;
}

function sectionHtml(sec: ResumeSection, ctx: Ctx): string {
  const meta = SECTION_META[sec.type];
  let body = "";
  if (meta.kind === "summary") {
    const text = ctx.d.basics.summary.trim();
    if (!text) return "";
    body = `<div class="summary rich">${richText(text)}</div>`;
  } else {
    const items = sec.items.filter((i) => i.visible && (i.title.trim() || i.subtitle.trim() || i.description.trim()));
    if (!items.length) return "";
    if (meta.kind === "entries") body = items.map((i) => entryHtml(i, sec, ctx)).join("");
    else if (meta.kind === "levels") body = levelsHtml(items, sec, ctx);
    else body = tagsHtml(items);
  }
  const cls = `sec sec-${sec.type} kind-${meta.kind}${sec.pageBreakBefore ? " page-break" : ""}`;
  return `<section class="${cls}"><h2 class="sec-title"><span>${esc(sectionTitle(sec, ctx))}</span></h2><div class="sec-body">${body}</div></section>`;
}

function sectionsHtml(ctx: Ctx, column?: "main" | "side"): string {
  return ctx.d.sections
    .filter((s) => s.visible && (!column || s.column === column))
    .map((s) => sectionHtml(s, ctx))
    .join("");
}

/* ------------------------------------------------------------------ */
/* Composición por plantilla                                           */
/* ------------------------------------------------------------------ */

function single(ctx: Ctx, header: string): string {
  return `<div class="pad page-pad">${header}<div class="secs">${personalSection(ctx)}${sectionsHtml(ctx)}</div></div>`;
}

function sidebar(ctx: Ctx, parts: { top?: string; sideTop?: string; mainTop?: string }): string {
  return `${parts.top ?? ""}<div class="grid"><aside class="col col-side pad">${parts.sideTop ?? ""}${personalSection(ctx)}${sectionsHtml(
    ctx,
    "side",
  )}</aside><main class="col col-main pad">${parts.mainTop ?? ""}${sectionsHtml(ctx, "main")}</main></div>`;
}

function templateBody(ctx: Ctx): string {
  const name = nameHtml(ctx);
  const headline = headlineHtml(ctx);
  const photo = photoHtml(ctx);
  switch (ctx.s.template) {
    case "aurora":
      return sidebar(ctx, {
        sideTop: `${photo}${contactSection(ctx)}`,
        mainTop: `<header class="hdr">${name}${headline}</header>`,
      });
    case "ejecutivo":
      return sidebar(ctx, {
        top: `<header class="band">${photo}<div class="band-text">${name}${headline}${contactList(ctx, "inline")}</div></header>`,
      });
    case "horizonte":
      return sidebar(ctx, {
        sideTop: `${photo}${contactSection(ctx)}`,
        mainTop: `<header class="hdr">${name}${headline}</header>`,
      });
    case "elegante":
      return single(
        ctx,
        `<header class="hdr"><div class="hdr-text">${name}${headline}${contactList(ctx, "inline")}</div>${photo}</header>`,
      );
    case "minimal":
      return single(
        ctx,
        `<header class="hdr">${photo}<div class="hdr-text">${name}${headline}</div>${contactList(ctx, "list")}</header>`,
      );
    case "ats":
      return single(ctx, `<header class="hdr">${name}${headline}${contactList(ctx, "inline")}</header>`);
    case "clasico":
    default:
      return single(ctx, `<header class="hdr">${photo}${name}${headline}${contactList(ctx, "inline")}</header>`);
  }
}

/* ------------------------------------------------------------------ */
/* CSS                                                                 */
/* ------------------------------------------------------------------ */

function variablesCss(s: ResumeSettings, page: { w: number; h: number }): string {
  const a = s.accent;
  return `:root{
--accent:${a};--accent-dark:${shade(a, 0.25)};--accent-soft:${tint(a, 0.1)};--accent-faint:${tint(a, 0.055)};--accent-line:${tint(a, 0.35)};
--on-accent:${contrastText(a)};
--text:#1d2129;--muted:#5d6472;--line:#dfe2e6;
--ff-head:${fontStack(s.headingFont)};--ff-body:${fontStack(s.bodyFont)};
--fs:${s.fontSize}pt;--lh:${s.lineHeight};--sp:${s.spacing};--m:${s.margin}mm;
--page-w:${page.w}mm;--page-h:${page.h}mm;--photo:${s.photo.size}mm;
--page-bg:#ffffff;
}
@page{size:${page.w}mm ${page.h}mm;margin:0}`;
}

const BASE_CSS = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
html.print,html.thumb{background:var(--page-bg)}
html.thumb body{width:var(--page-w);height:var(--page-h);overflow:hidden}
.cv{width:var(--page-w);font-family:var(--ff-body);font-size:var(--fs);line-height:var(--lh);color:var(--text);font-kerning:normal;text-rendering:optimizeLegibility;overflow-wrap:break-word;-webkit-font-smoothing:antialiased}
.cv a{color:inherit;text-decoration:none}
.ic{width:1.05em;height:1.05em;flex:none;vertical-align:-.16em}
.pad{padding:var(--m);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.name{font-family:var(--ff-head);font-weight:700;line-height:1.08;letter-spacing:-.005em;color:var(--text)}
.headline{color:var(--muted)}
.photo-wrap{flex:none;line-height:0}
.photo{display:block;width:var(--photo);height:var(--photo);object-fit:cover;background:#eee}
.ph-circle .photo{border-radius:50%}
.ph-rounded .photo{border-radius:14%}
.ph-square .photo{border-radius:0}
.ph-gray .photo{filter:grayscale(1)}
.ph-border .photo{border:.8mm solid var(--photo-border,var(--accent))}
.contact{list-style:none}
.contact li{display:flex;align-items:flex-start;gap:.5em}
.contact li .ic{margin-top:.17em;color:var(--icon-color,var(--accent))}
.contact-list li+li{margin-top:.38em}
.contact-inline{display:flex;flex-wrap:wrap;column-gap:1.25em;row-gap:.25em}
.contact-inline li{align-items:center;gap:.4em}
.contact-inline li .ic{margin-top:0}
.contact a{word-break:break-word}
.c-label{font-weight:600}
.pd{display:grid;grid-template-columns:max-content minmax(0,1fr);column-gap:1.1em;row-gap:.25em}
.pd-row{display:contents}
.pd dt{font-weight:600}
.layout-single .pd{grid-template-columns:max-content minmax(0,1fr) max-content minmax(0,1fr)}
.col-side .pd{display:block}
.col-side .pd-row{display:block;break-inside:avoid}
.col-side .pd-row+.pd-row{margin-top:.25em}
.col-side .pd dt,.col-side .pd dd{display:inline}
.col-side .pd dt:not(:empty)::after{content:": "}
.sec{margin-top:calc(1.45em * var(--sp))}
.secs>.sec:first-child,.col>.sec:first-child,.col>.hdr+.sec{margin-top:0}
.sec.page-break{break-before:page}
html.preview .sec.page-break{break-before:column}
.sec-title{font-family:var(--ff-head);font-size:1.18em;font-weight:700;color:var(--accent);line-height:1.25;margin-bottom:calc(.65em * var(--sp));break-after:avoid;break-inside:avoid}
.upper .sec-title{text-transform:uppercase;letter-spacing:.1em;font-size:1.02em}
.hs-line .sec-title{border-bottom:1px solid var(--accent-line);padding-bottom:.32em}
.hs-short .sec-title::after{content:"";display:block;width:2.4em;height:2px;background:currentColor;margin-top:.38em}
.hs-bar .sec-title{border-left:.28em solid currentColor;padding-left:.55em;line-height:1.15}
.entry{break-inside:avoid;margin-top:calc(.95em * var(--sp))}
.entry:first-child{margin-top:0}
.entry-head{display:flex;justify-content:space-between;align-items:baseline;gap:1em}
.entry-heading{min-width:0}
.entry-title{font-size:1.04em;font-weight:700;line-height:1.3;color:var(--text)}
.entry-sub{color:var(--accent);font-weight:600;margin-top:.05em}
.entry-sub .sep{color:var(--muted);font-weight:400}
.entry-link{font-weight:400;color:var(--muted)!important}
.entry-meta{flex:none;text-align:right;color:var(--muted);font-size:.9em;line-height:1.4;white-space:nowrap}
.entry-date{font-weight:600}
.nw{white-space:nowrap}
.entry-desc{margin-top:.32em}
.rich p+p,.rich p+ul,.rich ul+p{margin-top:.35em}
.rich ul{padding-left:1.15em}
.rich li{margin-top:.14em}
.rich li::marker{color:var(--accent)}
.rich strong{font-weight:700}
.summary{text-align:left}
.levels{list-style:none}
.lvl{break-inside:avoid}
.lvl+.lvl{margin-top:.55em}
.lvl-row{display:flex;justify-content:space-between;align-items:baseline;gap:.6em}
.lvl-name{font-weight:600}
.lvl-label{color:var(--muted);font-size:.88em;text-align:right}
.lvl-bar{height:.36em;border-radius:1em;background:var(--accent-soft);margin-top:.28em;overflow:hidden}
.lvl-bar i{display:block;height:100%;border-radius:inherit;background:var(--accent)}
.lvl-dots{display:flex;gap:.3em;margin-top:.3em}
.lvl-dots i{width:.62em;height:.62em;border-radius:50%;background:var(--accent-soft)}
.lvl-dots i.on{background:var(--accent)}
.lvl-kw{color:var(--muted);font-size:.88em;margin-top:.12em}
.tags{list-style:none;display:flex;flex-wrap:wrap;gap:.4em}
.tag{border:1px solid var(--accent-line);border-radius:999px;padding:.12em .7em;font-size:.92em}
.tag-l{color:var(--muted);font-size:.9em}
.layout-single .levels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:1.8em;row-gap:.6em}
.layout-single .lvl+.lvl{margin-top:0}
.grid{display:grid;grid-template-columns:var(--side-w,68mm) minmax(0,1fr)}
.side-right .grid{grid-template-columns:minmax(0,1fr) var(--side-w,68mm)}
.side-right .col-side{order:2}
.col-side .entry-head{display:block}
.col-side .entry-meta{text-align:left;white-space:normal;margin-top:.1em}
.col-side .lvl+.lvl{margin-top:.6em}
`;

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

export function renderResume(data: ResumeData, settings: ResumeSettings, opts: RenderOptions): RenderOutput {
  const meta = getTemplateMeta(settings.template);
  const page = PAGE_SIZES[settings.pageSize];
  const photo = settings.photo.show && meta.photo ? (opts.photoSrc ?? null) : null;
  const ctx: Ctx = { d: data, s: settings, t: CV_STRINGS[settings.language], photo };

  const classes = [
    "cv",
    `tpl-${meta.id}`,
    `layout-${meta.layout}`,
    `side-${settings.sidebarPosition}`,
    `hs-${settings.headingStyle}`,
    settings.uppercaseHeadings ? "upper" : "",
    `ph-${settings.photo.shape}`,
    settings.photo.grayscale ? "ph-gray" : "",
    settings.photo.border ? "ph-border" : "",
    settings.showIcons ? "icons" : "no-icons",
    photo ? "has-photo" : "no-photo",
  ]
    .filter(Boolean)
    .join(" ");

  const body = `<div class="${classes}">${templateBody(ctx)}</div>`;
  const css = `${variablesCss(settings, page)}\n${BASE_CSS}\n${TEMPLATE_CSS[meta.id](settings)}`;
  return { css, body, pageWidthMm: page.w, pageHeightMm: page.h };
}

/** Documento HTML completo (para PDF y miniaturas). */
export function buildDocument(
  out: RenderOutput,
  opts: { mode: RenderMode; fontCss: string; title: string; lang: string },
): string {
  return `<!DOCTYPE html><html lang="${esc(opts.lang)}" class="${opts.mode}"><head><meta charset="utf-8"><title>${esc(
    opts.title,
  )}</title><style>${opts.fontCss}\n${out.css}</style></head><body>${out.body}</body></html>`;
}

export function resumeFileName(data: ResumeData, fallback = "CV"): string {
  const name = `${data.basics.firstName} ${data.basics.lastName}`.trim();
  const base = name ? `CV ${name}` : fallback;
  return base.replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim() || "CV";
}

export function resumeDisplayName(data: ResumeData): string {
  return `${data.basics.firstName} ${data.basics.lastName}`.trim();
}
