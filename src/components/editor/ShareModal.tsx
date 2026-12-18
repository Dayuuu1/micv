"use client";

import { Check, Copy, ExternalLink, Globe, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/toast";
import { Modal, Switch } from "@/components/ui";

export function ShareModal({
  open,
  onClose,
  resumeId,
  isPublic,
  slug,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  resumeId: string;
  isPublic: boolean;
  slug: string | null;
  onChange: (value: { isPublic: boolean; slug: string | null }) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = slug && typeof window !== "undefined" ? `${window.location.origin}/cv/${slug}` : "";

  async function toggle(value: boolean) {
    setLoading(true);
    try {
      const res = await fetch(`/api/resumes/${resumeId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: value }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "No se pudo actualizar");
      onChange(json);
      toast(value ? "Enlace público activado" : "Enlace desactivado");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Modal open={open} onClose={onClose} title="Compartir currículum" description="Publica una versión web de tu CV y comparte el enlace.">
      <div className={loading ? "pointer-events-none opacity-60" : undefined}>
        <div className="flex items-start gap-3 rounded-xl border border-line bg-cream p-4">
          <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${isPublic ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-stone-600"}`}>
            {isPublic ? <Globe className="size-4" /> : <Lock className="size-4" />}
          </span>
          <div className="flex-1">
            <Switch
              checked={isPublic}
              onChange={toggle}
              label={isPublic ? "Enlace público activado" : "Solo tú puedes verlo"}
              description={
                isPublic
                  ? "Cualquiera con el enlace puede ver tu CV y descargarlo en PDF. No aparece en buscadores."
                  : "Actívalo para obtener un enlace que puedes enviar a reclutadores."
              }
            />
          </div>
        </div>

        {isPublic && url ? (
          <div className="mt-4">
            <div className="flex gap-2">
              <input
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
                className="h-10 flex-1 rounded-lg border border-line bg-white px-3 text-[13px] text-ink outline-none"
                aria-label="Enlace público"
              />
              <button
                type="button"
                onClick={copy}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-ink px-3.5 text-sm font-medium text-white hover:bg-ink-soft"
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copiado" : "Copiar"}
              </button>
            </div>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold-dark hover:underline"
            >
              Abrir página pública <ExternalLink className="size-3.5" />
            </a>
            <p className="mt-3 text-xs text-stone-500">Los cambios que hagas en el editor se reflejan automáticamente en el enlace.</p>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
