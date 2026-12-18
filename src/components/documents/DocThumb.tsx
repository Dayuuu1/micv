import clsx from "clsx";
import { FileText } from "lucide-react";
import type { DocumentInfo } from "@/lib/document-types";

/** Miniatura de un documento: la propia imagen o un icono de PDF con su número de páginas. */
export function DocThumb({ doc, className }: { doc: DocumentInfo; className?: string }) {
  const isImage = doc.mime !== "application/pdf";
  return (
    <div
      className={clsx(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-md border border-line bg-stone-50",
        className ?? "h-14 w-11",
      )}
    >
      {isImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- archivo privado servido por la API
        <img src={`/api/documents/${doc.id}`} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <>
          <FileText className="size-5 text-red-700/80" strokeWidth={1.6} />
          <span className="absolute inset-x-0 bottom-0 bg-red-700/85 py-px text-center text-[9px] font-semibold tracking-wide text-white">
            PDF
          </span>
        </>
      )}
    </div>
  );
}
