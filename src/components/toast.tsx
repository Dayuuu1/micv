"use client";

import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { useEffect, useState } from "react";

type ToastKind = "success" | "error" | "info";
interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

const EVENT = "micv:toast";
let counter = 0;

/** Muestra una notificación breve desde cualquier componente cliente. */
export function toast(message: string, kind: ToastKind = "success") {
  window.dispatchEvent(new CustomEvent<ToastItem>(EVENT, { detail: { id: ++counter, message, kind } }));
}

const ICON = { success: CheckCircle2, error: CircleAlert, info: Info };
const TONE = {
  success: "text-emerald-600",
  error: "text-red-600",
  info: "text-ink-soft",
};

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const item = (e as CustomEvent<ToastItem>).detail;
      setItems((list) => [...list.slice(-3), item]);
      setTimeout(() => setItems((list) => list.filter((t) => t.id !== item.id)), item.kind === "error" ? 6000 : 3500);
    };
    window.addEventListener(EVENT, onToast);
    return () => window.removeEventListener(EVENT, onToast);
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[100] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2" aria-live="polite">
      {items.map((t) => {
        const Icon = ICON[t.kind];
        return (
          <div
            key={t.id}
            className="pointer-events-auto flex animate-pop-in items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm shadow-lift"
            role={t.kind === "error" ? "alert" : "status"}
          >
            <Icon className={`mt-0.5 size-4 shrink-0 ${TONE[t.kind]}`} />
            <p className="flex-1 text-ink">{t.message}</p>
            <button
              type="button"
              onClick={() => setItems((list) => list.filter((x) => x.id !== t.id))}
              className="text-muted hover:text-ink"
              aria-label="Cerrar"
            >
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
