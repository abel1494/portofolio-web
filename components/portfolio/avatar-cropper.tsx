"use client";

import { useEffect, useRef, useState } from "react";

const VIEW_W = 400;
const VIEW_H = 500;
const OUTPUT_W = 800;
const OUTPUT_H = 1000;

interface Point {
  x: number;
  y: number;
}

interface AvatarCropperProps {
  file: File;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSave: (blob: Blob) => void | Promise<void>;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getLayout(width: number, height: number, zoom: number, center: Point) {
  const baseScale = Math.max(VIEW_W / width, VIEW_H / height);
  const scale = baseScale * zoom;
  const drawW = width * scale;
  const drawH = height * scale;
  return {
    scale,
    drawW,
    drawH,
    drawX: VIEW_W / 2 - center.x * drawW,
    drawY: VIEW_H / 2 - center.y * drawH,
  };
}

function clampCenter(center: Point, zoom: number, width: number, height: number): Point {
  const { drawW, drawH } = getLayout(width, height, zoom, center);
  const minX = Math.min(0.5, VIEW_W / (2 * drawW));
  const minY = Math.min(0.5, VIEW_H / (2 * drawH));
  return {
    x: clamp(center.x, minX, 1 - minX),
    y: clamp(center.y, minY, 1 - minY),
  };
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
}

export function AvatarCropper({ file, saving, error, onCancel, onSave }: AvatarCropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; center: Point } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [loadError, setLoadError] = useState("");
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<Point>({ x: 0.5, y: 0.5 });
  const [cropping, setCropping] = useState(false);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const nextImage = new Image();
    let active = true;

    nextImage.onload = () => {
      if (!active) return;
      setImage(nextImage);
      setZoom(1);
      setCenter({ x: 0.5, y: 0.5 });
    };
    nextImage.onerror = () => {
      if (active) setLoadError("Unable to read this image. Try another file.");
    };
    nextImage.src = objectUrl;

    return () => {
      active = false;
      URL.revokeObjectURL(objectUrl);
    };
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const layout = getLayout(image.naturalWidth, image.naturalHeight, zoom, center);
    context.fillStyle = "#0b0f19";
    context.fillRect(0, 0, VIEW_W, VIEW_H);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, layout.drawX, layout.drawY, layout.drawW, layout.drawH);
  }, [image, zoom, center]);

  function handleZoom(nextZoom: number) {
    setZoom(nextZoom);
    if (image) {
      setCenter((current) =>
        clampCenter(current, nextZoom, image.naturalWidth, image.naturalHeight),
      );
    }
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!image) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { startX: event.clientX, startY: event.clientY, center };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag || !image) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const screenToView = VIEW_W / rect.width;
    const layout = getLayout(image.naturalWidth, image.naturalHeight, zoom, drag.center);
    const next = {
      x: drag.center.x - ((event.clientX - drag.startX) * screenToView) / layout.drawW,
      y: drag.center.y - ((event.clientY - drag.startY) * screenToView) / layout.drawH,
    };
    setCenter(clampCenter(next, zoom, image.naturalWidth, image.naturalHeight));
  }

  function endDrag(event: React.PointerEvent<HTMLCanvasElement>) {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  async function handleCrop() {
    if (!image) return;
    setCropping(true);
    try {
      const layout = getLayout(image.naturalWidth, image.naturalHeight, zoom, center);
      const cropWidth = VIEW_W / layout.scale;
      const cropHeight = VIEW_H / layout.scale;
      const sourceX = center.x * image.naturalWidth - cropWidth / 2;
      const sourceY = center.y * image.naturalHeight - cropHeight / 2;

      const output = document.createElement("canvas");
      output.width = OUTPUT_W;
      output.height = OUTPUT_H;
      const context = output.getContext("2d");
      if (!context) throw new Error("Canvas is not supported in this browser.");
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(
        image,
        sourceX,
        sourceY,
        cropWidth,
        cropHeight,
        0,
        0,
        OUTPUT_W,
        OUTPUT_H,
      );

      const webp = await canvasToBlob(output, "image/webp");
      const blob =
        webp && webp.type === "image/webp" ? webp : await canvasToBlob(output, "image/jpeg");
      if (!blob) throw new Error("Unable to create cropped image.");
      await onSave(blob);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Unable to crop image.");
    } finally {
      setCropping(false);
    }
  }

  const busy = saving || cropping;
  const shownError = error || loadError;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-cropper-title"
    >
      <div className="liquid-glass-sakura flex max-h-[92vh] w-full max-w-3xl flex-col gap-5 overflow-y-auto rounded-[24px] p-5 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="avatar-cropper-title" className="text-xl font-semibold leading-7 text-mist">
              Crop Profile Photo
            </h2>
            <p className="text-[13px] leading-5 text-muted">
              Crop locked to 4:5. Drag the photo and adjust zoom to choose what appears in the hero.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Close cropper"
            className="liquid-glass-pill flex h-9 w-9 flex-none items-center justify-center rounded-full text-muted transition-colors hover:text-pink-soft disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_220px]">
          <div className="flex justify-center">
            <div className="relative w-full max-w-[360px]">
              <canvas
                ref={canvasRef}
                width={VIEW_W}
                height={VIEW_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                className="aspect-[4/5] w-full cursor-grab touch-none select-none rounded-[18px] border border-line bg-ink-low active:cursor-grabbing"
              />
              {!image && !shownError ? (
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
                  Loading photo…
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="liquid-glass flex flex-col gap-2 rounded-[18px] p-4">
              <span className="text-xs font-medium uppercase tracking-wider text-pink-soft">
                Zoom
              </span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                disabled={!image || busy}
                onChange={(event) => handleZoom(Number(event.target.value))}
                aria-label="Photo zoom"
                className="w-full accent-[#ff2d75]"
              />
              <div className="flex items-center justify-between text-[11px] tabular-nums text-muted">
                <span>1.0×</span>
                <span className="text-pink-light">{zoom.toFixed(2)}×</span>
                <span>3.0×</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 text-[13px] leading-5 text-muted">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg text-pink-soft" aria-hidden="true">
                  pan_tool
                </span>
                <span>Drag to reposition</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg text-pink-soft" aria-hidden="true">
                  crop_portrait
                </span>
                <span>Output 4:5 portrait</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg text-pink-soft" aria-hidden="true">
                  compress
                </span>
                <span>Saved as WebP or JPEG</span>
              </div>
            </div>
          </div>
        </div>

        {shownError ? (
          <div
            role="alert"
            className="rounded-[12px] border border-sakura/40 bg-sakura/10 px-4 py-3 text-sm text-pink-soft"
          >
            {shownError}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="liquid-glass-pill inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium text-mist transition-colors hover:border-sakura disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleCrop()}
            disabled={!image || busy}
            className="sakura-pill-btn inline-flex items-center justify-center rounded-full px-6 py-2.5 text-sm font-medium text-ink transition-all hover:opacity-95 disabled:opacity-60"
          >
            {saving ? "Saving…" : cropping ? "Cropping…" : "Crop & Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
