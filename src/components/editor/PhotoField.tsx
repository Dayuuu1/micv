"use client";

import { Camera, ImagePlus, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { toast } from "@/components/toast";
import { Button, Modal } from "@/components/ui";

const VIEW = 288; // tamaño del visor de recorte (px)
const OUTPUT = 640; // tamaño final de la foto (px)

interface Props {
  photoSrc: string | null;
  onUploaded: (photoId: string, dataUrl: string) => void;
  onRemove: () => void;
}

export function PhotoField({ photoSrc, onUploaded, onRemove }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast("Selecciona un archivo de imagen (JPG, PNG o WebP)", "error");
      return;
    }
    if (f.size > 15 * 1024 * 1024) {
      toast("La imagen es demasiado grande (máximo 15 MB)", "error");
      return;
    }
    setFile(f);
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="group relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-stone-100 text-stone-400 transition hover:border-stone-300"
        aria-label={photoSrc ? "Cambiar foto" : "Subir foto"}
      >
        {photoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoSrc} alt="Foto de perfil" className="size-full object-cover" />
        ) : (
          <Camera className="size-6" />
        )}
        <span className="absolute inset-0 grid place-items-center bg-ink/45 text-white opacity-0 transition group-hover:opacity-100">
          <ImagePlus className="size-5" />
        </span>
      </button>
      <div>
        <p className="text-sm font-medium text-ink">Foto de perfil</p>
        <p className="mt-0.5 text-xs text-stone-500">Opcional. Podrás recortarla y ajustar su forma en Diseño.</p>
        <div className="mt-2 flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => inputRef.current?.click()}>
            {photoSrc ? "Cambiar" : "Subir foto"}
          </Button>
          {photoSrc ? (
            <Button size="sm" variant="ghost" onClick={onRemove}>
              <Trash2 className="size-3.5" /> Quitar
            </Button>
          ) : null}
        </div>
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/*" className="hidden" onChange={pick} />
      <CropModal
        file={file}
        onClose={() => setFile(null)}
        onDone={(id, url) => {
          setFile(null);
          onUploaded(id, url);
        }}
      />
    </div>
  );
}

function CropModal({
  file,
  onClose,
  onDone,
}: {
  file: File | null;
  onClose: () => void;
  onDone: (photoId: string, dataUrl: string) => void;
}) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [uploading, setUploading] = useState(false);
  const drag = useRef<{ startX: number; startY: number; x: number; y: number } | null>(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const base = VIEW / Math.min(image.naturalWidth, image.naturalHeight);
      setImg(image);
      setZoom(1);
      setPos({ x: (VIEW - image.naturalWidth * base) / 2, y: (VIEW - image.naturalHeight * base) / 2 });
    };
    image.onerror = () => {
      toast("No se pudo leer la imagen. Prueba con un JPG o PNG.", "error");
      onClose();
    };
    image.src = url;
    return () => {
      URL.revokeObjectURL(url);
      setImg(null);
    };
  }, [file, onClose]);

  const base = img ? VIEW / Math.min(img.naturalWidth, img.naturalHeight) : 1;
  const scale = base * zoom;
  const w = img ? img.naturalWidth * scale : VIEW;
  const h = img ? img.naturalHeight * scale : VIEW;

  const clamp = (x: number, y: number, cw = w, ch = h) => ({
    x: Math.min(0, Math.max(VIEW - cw, x)),
    y: Math.min(0, Math.max(VIEW - ch, y)),
  });

  function changeZoom(next: number) {
    if (!img) return;
    const z = Math.min(4, Math.max(1, next));
    const nw = img.naturalWidth * base * z;
    const nh = img.naturalHeight * base * z;
    // Mantener centrado el punto medio del visor
    const cx = (VIEW / 2 - pos.x) / w;
    const cy = (VIEW / 2 - pos.y) / h;
    setZoom(z);
    setPos(clamp(VIEW / 2 - cx * nw, VIEW / 2 - cy * nh, nw, nh));
  }

  function onPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startY: e.clientY, x: pos.x, y: pos.y };
  }
  function onPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    setPos(clamp(d.x + e.clientX - d.startX, d.y + e.clientY - d.startY));
  }

  async function save() {
    if (!img) return;
    setUploading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT;
      canvas.height = OUTPUT;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Tu navegador no permite procesar la imagen");
      ctx.imageSmoothingQuality = "high";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, OUTPUT, OUTPUT);
      ctx.drawImage(img, -pos.x / scale, -pos.y / scale, VIEW / scale, VIEW / scale, 0, 0, OUTPUT, OUTPUT);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
      if (!blob) throw new Error("No se pudo procesar la imagen");
      const res = await fetch("/api/photos", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "No se pudo subir la foto");
      onDone(json.id, canvas.toDataURL("image/jpeg", 0.9));
      toast("Foto actualizada");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal
      open={!!file}
      onClose={onClose}
      size="sm"
      title="Recortar foto"
      description="Arrastra para encuadrar y usa el zoom para ajustar."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={save} loading={uploading} disabled={!img}>
            Usar esta foto
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center">
        <div
          className="relative cursor-grab touch-none overflow-hidden rounded-xl bg-stone-100 select-none active:cursor-grabbing"
          style={{ width: VIEW, height: VIEW }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onWheel={(e) => changeZoom(zoom - e.deltaY * 0.0015)}
        >
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={img.src}
              alt=""
              draggable={false}
              className="pointer-events-none absolute max-w-none"
              style={{ width: w, height: h, left: pos.x, top: pos.y }}
            />
          ) : null}
          {/* Guía circular */}
          <div className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_9999px_rgba(23,33,47,0.35)] [mask:radial-gradient(circle_at_center,transparent_70.5%,#000_71%)]" />
          <div className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/80" />
        </div>
        <div className="mt-5 flex w-full max-w-[288px] items-center gap-3">
          <ZoomOut className="size-4 text-stone-400" />
          <input
            type="range"
            min={1}
            max={4}
            step={0.01}
            value={zoom}
            onChange={(e) => changeZoom(Number(e.target.value))}
            className="flex-1"
            aria-label="Zoom"
          />
          <ZoomIn className="size-4 text-stone-400" />
        </div>
      </div>
    </Modal>
  );
}
