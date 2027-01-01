"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { ProjectMedia } from "@/lib/portfolio-types";

interface ProjectCarouselProps {
  title: string;
  media: ProjectMedia[];
  fallbackImage?: string | null;
}

export function ProjectCarousel({ title, media, fallbackImage }: ProjectCarouselProps) {
  const slides = useMemo<ProjectMedia[]>(() => {
    if (media.length > 0) return media;
    if (!fallbackImage) return [];
    return [
      {
        id: -1,
        projectId: 0,
        type: "image",
        url: fallbackImage,
        thumbnailUrl: null,
        altText: `${title} cover image`,
        sortOrder: 0,
      },
    ];
  }, [fallbackImage, media, title]);

  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const current = slides[Math.min(index, slides.length - 1)];

  const goTo = useCallback(
    (nextIndex: number) => {
      if (slides.length === 0) return;
      setIndex((nextIndex + slides.length) % slides.length);
    },
    [slides.length],
  );

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 48) return;
    goTo(delta < 0 ? index + 1 : index - 1);
  }

  if (slides.length === 0) {
    return (
      <div className="liquid-glass-sakura flex aspect-video w-full items-center justify-center rounded-[24px]">
        <img src="/assets/logo-as.png" alt="" className="h-24 w-24 rounded-2xl object-contain" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} media gallery`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") goTo(index - 1);
          if (event.key === "ArrowRight") goTo(index + 1);
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="liquid-glass-sakura relative aspect-video w-full overflow-hidden rounded-[24px] focus-visible:outline-none"
      >
        <div aria-live="polite" className="h-full w-full">
          {current.type === "video" ? (
            <video
              key={current.id}
              controls
              playsInline
              preload="metadata"
              poster={current.thumbnailUrl ?? fallbackImage ?? undefined}
              className="h-full w-full object-cover"
            >
              <source src={current.url} />
              Your browser does not support embedded video.
            </video>
          ) : (
            <img
              key={current.id}
              src={current.url}
              alt={current.altText ?? `${title} slide ${index + 1}`}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-3 inset-y-0 flex items-center justify-between">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous slide"
            className="liquid-glass-pill pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full text-mist transition-colors hover:border-sakura hover:text-pink-soft"
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              ‹
            </span>
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next slide"
            className="liquid-glass-pill pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full text-mist transition-colors hover:border-sakura hover:text-pink-soft"
          >
            <span aria-hidden="true" className="text-2xl leading-none">
              ›
            </span>
          </button>
        </div>

        <div className="liquid-glass-pill absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-medium tabular-nums text-mist">
          {current.type === "video" ? "Video" : "Photo"} · {String(index + 1).padStart(2, "0")} /{" "}
          {String(slides.length).padStart(2, "0")}
        </div>
      </div>

      <div role="group" aria-label="Slide controls" className="grid grid-cols-5 gap-2">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index;
          const preview = slide.type === "video" ? slide.thumbnailUrl : slide.url;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(slideIndex)}
              aria-label={`Slide ${slideIndex + 1}${slide.type === "video" ? " (Video)" : ""}`}
              aria-current={active ? "true" : "false"}
              className={
                active
                  ? "relative aspect-video overflow-hidden rounded-[8px] border-2 border-sakura shadow-[0_0_16px_rgba(255,45,117,0.45)]"
                  : "liquid-glass relative aspect-video overflow-hidden rounded-[8px] opacity-70 transition-opacity hover:opacity-100"
              }
            >
              {preview ? (
                <img
                  src={preview}
                  alt={slide.altText ?? `${title} slide ${slideIndex + 1} thumbnail`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-ink-low">
                  <img src="/assets/logo-as.png" alt="" className="h-11 w-11 rounded-lg object-contain" />
                </span>
              )}
              {slide.type === "video" ? (
                <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-xl text-mist">
                  ▶
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
