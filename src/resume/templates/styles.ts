// CSS específico de cada plantilla. Se combina con BASE_CSS (render.ts).
// Las variables (--accent, --m, --side-w...) se definen en :root.
import type { ResumeSettings, TemplateId } from "../types";

/** Fondo de página con panel lateral (se repite en todas las páginas del PDF). */
function sidePanelBg(s: ResumeSettings, width: string, color: string): string {
  const dir = s.sidebarPosition === "left" ? "to right" : "to left";
  return `linear-gradient(${dir},${color} 0,${color} ${width},#ffffff ${width},#ffffff 100%)`;
}

const aurora = (s: ResumeSettings) => `
:root{--side-w:70mm;--page-bg:${sidePanelBg(s, "70mm", "var(--accent)")}}
.tpl-aurora .col-side{color:var(--on-accent);font-size:.94em;padding:calc(var(--m)*1.1) calc(var(--m)*.85);--icon-color:var(--on-accent);--photo-border:var(--on-accent)}
.tpl-aurora .col-side .photo-wrap{display:flex;justify-content:center;margin-bottom:calc(1.7em*var(--sp))}
.tpl-aurora .col-side .sec-title{color:var(--on-accent);border-color:color-mix(in srgb,var(--on-accent) 35%,transparent)}
.tpl-aurora .col-side .lvl-label,.tpl-aurora .col-side .lvl-kw,.tpl-aurora .col-side .entry-meta,.tpl-aurora .col-side .tag-l,.tpl-aurora .col-side .entry-sub .sep{color:color-mix(in srgb,var(--on-accent) 72%,transparent)}
.tpl-aurora .col-side .lvl-bar,.tpl-aurora .col-side .lvl-dots i{background:color-mix(in srgb,var(--on-accent) 22%,transparent)}
.tpl-aurora .col-side .lvl-bar i,.tpl-aurora .col-side .lvl-dots i.on{background:var(--on-accent)}
.tpl-aurora .col-side .tag{border-color:color-mix(in srgb,var(--on-accent) 45%,transparent)}
.tpl-aurora .col-side .entry-title,.tpl-aurora .col-side .entry-sub{color:var(--on-accent)}
.tpl-aurora .col-side .rich li::marker{color:var(--on-accent)}
.tpl-aurora .col-side .entry-link{color:inherit!important}
.tpl-aurora .col-main{padding-left:calc(var(--m)*1.05);padding-right:var(--m);padding-top:calc(var(--m)*1.1)}
.tpl-aurora .hdr{margin-bottom:calc(1.9em*var(--sp))}
.tpl-aurora .name{font-size:2.75em;color:var(--text)}
.tpl-aurora .name .first{font-weight:300}
.tpl-aurora .name .last{font-weight:700;color:var(--accent)}
.tpl-aurora .headline{margin-top:.6em;font-size:.98em;letter-spacing:.18em;text-transform:uppercase;font-weight:600}
`;

const ejecutivo = (s: ResumeSettings) => `
:root{--side-w:66mm;--page-bg:${sidePanelBg(s, "66mm", "var(--accent-faint)")}}
.tpl-ejecutivo .band{background:var(--accent);color:var(--on-accent);display:flex;align-items:center;gap:7mm;padding:calc(var(--m)*1.1) var(--m);--icon-color:var(--on-accent);--photo-border:var(--on-accent)}
.tpl-ejecutivo .band-text{flex:1;min-width:0}
.tpl-ejecutivo .band .name{color:var(--on-accent);font-size:2.6em;letter-spacing:.01em}
.tpl-ejecutivo .band .headline{color:color-mix(in srgb,var(--on-accent) 85%,transparent);text-transform:uppercase;letter-spacing:.2em;font-size:.9em;margin-top:.5em;font-weight:600}
.tpl-ejecutivo .band .contact{margin-top:1.15em;font-size:.9em}
.tpl-ejecutivo .col-side{padding:calc(var(--m)*.95) calc(var(--m)*.8)}
.tpl-ejecutivo .col-main{padding-top:calc(var(--m)*.95)}
.tpl-ejecutivo .sec-title{color:var(--accent-dark)}
.tpl-ejecutivo.hs-bar .sec-title{border-left-color:var(--accent)}
`;

const horizonte = (s: ResumeSettings) => `
:root{--side-w:66mm;--page-bg:${sidePanelBg(s, "66mm", "var(--accent-faint)")}}
.tpl-horizonte .col-side{padding:calc(var(--m)*1.1) calc(var(--m)*.85)}
.tpl-horizonte .col-side .photo-wrap{display:flex;justify-content:center;margin-bottom:calc(1.6em*var(--sp))}
.tpl-horizonte .col-main{padding-top:calc(var(--m)*1.1)}
.tpl-horizonte .hdr{margin-bottom:calc(1.6em*var(--sp));padding-bottom:calc(1.15em*var(--sp));border-bottom:1px solid var(--line)}
.tpl-horizonte .name{font-size:2.6em;font-weight:600}
.tpl-horizonte .name .last{color:var(--accent)}
.tpl-horizonte .headline{margin-top:.4em;font-size:1.12em;letter-spacing:.01em}
.tpl-horizonte .col-main .kind-entries .sec-body{border-left:1.5px solid var(--accent-line);margin-left:.3em;padding-left:1.15em}
.tpl-horizonte .col-main .kind-entries .entry{position:relative}
.tpl-horizonte .col-main .kind-entries .entry::before{content:"";position:absolute;left:calc(-1.49em - .75px);top:.33em;width:.68em;height:.68em;border-radius:50%;background:#fff;border:2px solid var(--accent)}
.tpl-horizonte .entry-title{font-family:var(--ff-head)}
`;

const elegante = () => `
.tpl-elegante .hdr{display:flex;align-items:center;justify-content:space-between;gap:8mm;padding-bottom:calc(1.3em*var(--sp));margin-bottom:calc(1.7em*var(--sp));border-bottom:1px solid var(--accent-line)}
.tpl-elegante .hdr-text{min-width:0;flex:1}
.tpl-elegante .name{font-size:3em;font-weight:500}
.tpl-elegante .headline{margin-top:.55em;color:var(--accent);text-transform:uppercase;letter-spacing:.24em;font-size:.88em;font-weight:700}
.tpl-elegante .hdr .contact{margin-top:1.15em;font-size:.92em;color:var(--muted)}
.tpl-elegante .sec-title{font-size:.96em;letter-spacing:.2em}
.tpl-elegante.hs-line .sec-title{border-bottom:0;padding-bottom:0;display:flex;align-items:center;gap:.9em}
.tpl-elegante.hs-line .sec-title::after{content:"";flex:1;height:1px;background:var(--accent-line)}
.tpl-elegante .entry{display:grid;grid-template-columns:29mm minmax(0,1fr);column-gap:6mm;grid-template-areas:"meta head" "meta desc"}
.tpl-elegante .entry-head{display:contents}
.tpl-elegante .entry-heading{grid-area:head}
.tpl-elegante .entry-meta{grid-area:meta;text-align:left;white-space:normal;font-size:.84em;padding-top:.2em}
.tpl-elegante .entry-date{color:var(--accent);font-weight:700;letter-spacing:.05em;text-transform:uppercase}
.tpl-elegante .entry-desc{grid-area:desc}
.tpl-elegante .entry-title{font-family:var(--ff-head);font-size:1.16em;font-weight:600}
.tpl-elegante .entry-sub{color:var(--muted);font-style:italic;font-weight:400}
.tpl-elegante .kind-summary .sec-body,.tpl-elegante .kind-levels .sec-body,.tpl-elegante .kind-tags .sec-body{padding-left:35mm}
.tpl-elegante .summary{font-size:1.03em}
`;

const clasico = () => `
.tpl-clasico .hdr{text-align:center;margin-bottom:calc(1.5em*var(--sp));padding-bottom:calc(1.1em*var(--sp));border-bottom:3px double var(--accent-line)}
.tpl-clasico .photo-wrap{display:flex;justify-content:center;margin-bottom:1em}
.tpl-clasico .name{font-size:2.55em;font-weight:500;text-transform:uppercase;letter-spacing:.14em}
.tpl-clasico .headline{margin-top:.35em;font-size:1.15em;font-style:italic;color:var(--accent)}
.tpl-clasico .hdr .contact{justify-content:center;margin-top:.85em;font-size:.92em;color:var(--muted);column-gap:1.4em}
.tpl-clasico .sec-title{text-align:center;letter-spacing:.18em;font-size:1.02em}
.tpl-clasico.hs-line .sec-title{border-bottom:0;padding-bottom:0;display:flex;align-items:center;gap:1em}
.tpl-clasico.hs-line .sec-title::before,.tpl-clasico.hs-line .sec-title::after{content:"";flex:1;height:1px;background:var(--accent-line)}
.tpl-clasico.hs-short .sec-title::after{margin-left:auto;margin-right:auto}
.tpl-clasico.hs-bar .sec-title{text-align:left}
.tpl-clasico .entry-title{font-family:var(--ff-head);font-size:1.16em;font-weight:600}
.tpl-clasico .entry-sub{font-style:italic;font-weight:400}
`;

const minimal = () => `
.tpl-minimal .hdr{display:flex;align-items:flex-end;gap:7mm;margin-bottom:calc(1.9em*var(--sp))}
.tpl-minimal .hdr-text{flex:1;min-width:0}
.tpl-minimal .name{font-size:3.1em;letter-spacing:-.03em;line-height:.98}
.tpl-minimal .name span{display:block}
.tpl-minimal .name .first{font-weight:300}
.tpl-minimal .headline{margin-top:.6em;font-size:1.1em}
.tpl-minimal .hdr .contact{flex:none;max-width:64mm;font-size:.88em;color:var(--muted)}
.tpl-minimal .hdr .contact li+li{margin-top:.25em}
.tpl-minimal .sec{display:grid;grid-template-columns:33mm minmax(0,1fr);column-gap:6mm;border-top:1px solid var(--line);padding-top:calc(.95em*var(--sp));margin-top:calc(1.15em*var(--sp))}
.tpl-minimal .secs>.sec:first-child{margin-top:0}
.tpl-minimal .sec-title{font-size:.8em;margin:0;padding-top:.3em;line-height:1.35}
.tpl-minimal.upper .sec-title{letter-spacing:.16em;font-size:.78em}
.tpl-minimal.hs-line .sec-title{border-bottom:0;padding-bottom:0}
.tpl-minimal.hs-bar .sec-title{align-self:start}
`;

const ats = () => `
.tpl-ats .hdr{margin-bottom:calc(1.2em*var(--sp))}
.tpl-ats .name{font-size:2.2em}
.tpl-ats .headline{margin-top:.25em;font-size:1.1em;color:var(--text)}
.tpl-ats .hdr .contact{margin-top:.6em;column-gap:0;color:var(--text)}
.tpl-ats .contact .ic{display:none}
.tpl-ats .contact-inline li:not(:last-child)::after{content:"|";margin:0 .6em;color:var(--muted)}
.tpl-ats .sec-title{color:var(--text)}
.tpl-ats.hs-line .sec-title{border-color:#9a9a9a}
.tpl-ats .entry-sub{color:var(--text);font-weight:400;font-style:italic}
.tpl-ats .lvl-bar,.tpl-ats .lvl-dots{display:none}
.tpl-ats .tags{gap:.25em .5em}
.tpl-ats .tag{border:0;padding:0;border-radius:0;font-size:1em}
.tpl-ats .tag+.tag::before{content:"•";margin-right:.5em;color:var(--muted)}
.tpl-ats .rich li::marker{color:var(--text)}
`;

export const TEMPLATE_CSS: Record<TemplateId, (s: ResumeSettings) => string> = {
  aurora,
  ejecutivo,
  horizonte,
  elegante,
  clasico,
  minimal,
  ats,
};
