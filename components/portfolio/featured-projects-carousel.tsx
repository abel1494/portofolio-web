"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { ProjectTransitionLink } from "@/components/portfolio/project-transition";
import type { PortfolioProject } from "@/lib/portfolio-types";

interface FeaturedProjectsCarouselProps {
  projects: PortfolioProject[];
}

function getPerView(width: number) {
  if (width >= 1024) return 3;
  if (width >= 768) return 2;
  return 1;
}

export function FeaturedProjectsCarousel({ projects }: FeaturedProjectsCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [perView, setPerView] = useState(3);
  const [activePage, setActivePage] = useState(0);

  const pages = useMemo(() => {
    const chunks: PortfolioProject[][] = [];
    for (let index = 0; index < projects.length; index += perView) {
      chunks.push(projects.slice(index, index + perView));
    }
    return chunks;
  }, [perView, projects]);

  const pageCount = pages.length;
  const safeActivePage = Math.min(activePage, Math.max(pageCount - 1, 0));

  useEffect(() => {
    function updatePerView() {
      setPerView(getPerView(window.innerWidth));
    }

    updatePerView();
    window.addEventListener("resize", updatePerView);
    return () => window.removeEventListener("resize", updatePerView);
  }, []);

  useEffect(() => {
    setActivePage(0);
    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollTo({ left: 0, behavior: "auto" });
    }
  }, [perView]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const syncActivePageFromScroll = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport || pageCount === 0) return;

    const width = viewport.clientWidth;
    if (width === 0) return;

    const nextPage = Math.min(Math.round(viewport.scrollLeft / width), pageCount - 1);
    setActivePage((current) => (current === nextPage ? current : nextPage));
  }, [pageCount]);

  function handleScroll() {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      syncActivePageFromScroll();
    });
  }

  const goToPage = useCallback(
    (nextPage: number) => {
      if (pageCount === 0) return;
      const clamped = Math.min(Math.max(nextPage, 0), pageCount - 1);
      const viewport = viewportRef.current;
      if (!viewport) return;

      viewport.scrollTo({
        left: clamped * viewport.clientWidth,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    },
    [pageCount, prefersReducedMotion],
  );

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToPage(safeActivePage - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goToPage(safeActivePage + 1);
    }
  }

  if (projects.length === 0) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className={pageCount > 1 ? "relative px-10 md:px-14" : "relative"}>
        <div
          ref={viewportRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Published projects"
          tabIndex={0}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          className="project-carousel-viewport focus-visible:outline-none"
        >
          <div className="project-carousel-track">
            {pages.map((page, pageIndex) => (
              <div
                key={page[0]?.id ?? pageIndex}
                className="project-carousel-page"
                role="group"
                aria-roledescription="slide"
                aria-label={`Page ${pageIndex + 1} of ${pageCount}`}
              >
                {page.map((project, itemIndex) => {
                  const projectNumber = pageIndex * perView + itemIndex + 1;
                  return (
                    <ProjectTransitionLink
                      key={project.id}
                      href={`/projects/${project.slug}`}
                      title={project.title}
                      imageUrl={project.thumbnailUrl}
                      className="block h-full min-w-0 rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sakura"
                    >
                      <article className="project-card liquid-glass group flex h-full flex-col overflow-hidden rounded-[24px]">
                        <div className="relative aspect-video w-full overflow-hidden p-3 pb-0">
                          <div className="relative h-full w-full overflow-hidden rounded-[18px] bg-ink-low">
                            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-ink-high to-ink-low">
                              <img
                                src="/assets/logo-as.png"
                                alt=""
                                className="h-20 w-20 rounded-2xl object-contain opacity-90"
                              />
                            </div>
                            {project.thumbnailUrl ? (
                              <img
                                src={project.thumbnailUrl}
                                alt={`${project.title} thumbnail`}
                                loading={projectNumber === 1 ? "eager" : "lazy"}
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                                className="relative h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                              />
                            ) : null}
                            <span className="liquid-glass-pill absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium tabular-nums text-mist">
                              {String(projectNumber).padStart(2, "0")}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                          <div className="flex flex-col gap-2">
                            <h3 className="text-xl font-semibold leading-7 text-mist">{project.title}</h3>
                            <p className="text-pretty text-[15px] leading-6 text-muted">
                              {project.shortDescription}
                            </p>
                          </div>
                          <footer className="flex items-center justify-end pt-1">
                            <span className="inline-flex items-center gap-1 text-sm font-medium text-pink-soft transition-colors group-hover:text-pink-light">
                              View Project <span aria-hidden="true">→</span>
                            </span>
                          </footer>
                        </div>
                      </article>
                    </ProjectTransitionLink>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {pageCount > 1 ? (
          <>
            <button
              type="button"
              onClick={() => goToPage(safeActivePage - 1)}
              disabled={safeActivePage === 0}
              aria-label="Previous project page"
              className="project-carousel-arrow liquid-glass absolute left-0 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-base text-mist transition-all hover:border-sakura hover:text-pink-soft disabled:cursor-not-allowed disabled:opacity-35 md:h-11 md:w-11 md:text-lg"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => goToPage(safeActivePage + 1)}
              disabled={safeActivePage === pageCount - 1}
              aria-label="Next project page"
              className="project-carousel-arrow liquid-glass absolute right-0 top-1/2 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-base text-mist transition-all hover:border-sakura hover:text-pink-soft disabled:cursor-not-allowed disabled:opacity-35 md:h-11 md:w-11 md:text-lg"
            >
              <span aria-hidden="true">→</span>
            </button>
          </>
        ) : null}
      </div>

      {pageCount > 1 ? (
        <div className="flex items-center justify-center gap-2" role="group" aria-label="Project pages">
          {pages.map((page, pageIndex) => {
            const isActive = pageIndex === safeActivePage;
            return (
              <button
                key={page[0]?.id ?? pageIndex}
                type="button"
                onClick={() => goToPage(pageIndex)}
                aria-label={`Go to page ${pageIndex + 1} of ${pageCount}`}
                aria-current={isActive ? "true" : "false"}
                className="carousel-dot"
              />
            );
          })}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        Showing page {safeActivePage + 1} of {pageCount}:{" "}
        {pages[safeActivePage]?.map((project) => project.title).join(", ")}
      </p>
    </div>
  );
}
