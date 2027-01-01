"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { portfolioApi } from "@/lib/portfolio-client";
import type { PortfolioProject } from "@/lib/portfolio-types";

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadProjects = useCallback(async () => {
    try {
      const response = await portfolioApi<{ projects: PortfolioProject[] }>("/api/admin/projects");
      setProjects(response.projects);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load projects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  async function toggleFeatured(project: PortfolioProject) {
    setBusyId(project.id);
    setError("");
    try {
      const response = await portfolioApi<{ project: PortfolioProject }>(
        `/api/admin/projects/${project.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ featured: !project.featured }),
        },
      );
      setProjects((current) =>
        current.map((item) =>
          item.id === project.id ? { ...item, featured: response.project.featured } : item,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update project.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteProject(project: PortfolioProject) {
    if (!window.confirm(`Delete "${project.title}" and its media? This cannot be undone.`)) return;
    setBusyId(project.id);
    setError("");
    try {
      await portfolioApi<{ ok: boolean }>(`/api/admin/projects/${project.id}`, { method: "DELETE" });
      setProjects((current) => current.filter((item) => item.id !== project.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete project.");
    } finally {
      setBusyId(null);
    }
  }

  const featuredCount = projects.filter((project) => project.featured).length;
  const draftCount = projects.filter((project) => !project.published).length;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
          Projects
        </h1>
        <Link
          href="/admin/projects/new"
          className="sakura-pill-btn inline-flex items-center justify-center gap-1 rounded-full px-6 py-2.5 text-sm font-medium text-ink transition-all hover:opacity-95"
        >
          + Add Project
        </Link>
      </header>

      <section aria-label="Project summary" className="flex flex-wrap items-center gap-4">
        <div className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-6 py-2.5">
          <span className="text-xs font-medium text-muted">Total Projects</span>
          <span className="text-base font-semibold tabular-nums text-mist">{projects.length}</span>
        </div>
        <div className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-6 py-2.5">
          <span className="text-xs font-medium text-muted">Featured</span>
          <span className="text-base font-semibold tabular-nums text-pink-soft">{featuredCount}</span>
        </div>
        <div className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-6 py-2.5">
          <span className="text-xs font-medium text-muted">Drafts</span>
          <span className="text-base font-semibold tabular-nums text-mist">{draftCount}</span>
        </div>
      </section>

      {error ? (
        <div role="alert" className="rounded-[12px] border border-sakura/40 bg-sakura/10 px-4 py-3 text-sm text-pink-soft">
          {error}
        </div>
      ) : null}

      <section aria-label="Projects list" className="flex flex-col gap-4">
        {loading ? (
          <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted">Loading projects…</div>
        ) : null}

        {!loading && projects.length === 0 ? (
          <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted">
            No projects yet. Add your first project to get started.
          </div>
        ) : null}

        {projects.map((project) => {
          const busy = busyId === project.id;
          return (
            <article
              key={project.id}
              className="liquid-glass flex flex-col justify-between gap-4 rounded-[18px] p-4 md:flex-row md:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="h-14 w-24 flex-none overflow-hidden rounded-[8px] border border-line bg-ink-low">
                  {project.thumbnailUrl ? (
                    <img
                      src={project.thumbnailUrl}
                      alt={`${project.title} thumbnail`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center">
                      <img src="/assets/logo-as.png" alt="" className="h-10 w-10 rounded-lg object-contain" />
                    </span>
                  )}
                </div>
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 className="truncate text-base font-semibold leading-6 text-mist">{project.title}</h2>
                  <p className="truncate text-[13px] leading-5 text-muted">{project.shortDescription}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <span className="text-xs font-medium tabular-nums text-muted">
                  {project.videoCount ?? 0} Video · {project.imageCount ?? 0} Photos
                </span>

                <label className="inline-flex cursor-pointer items-center gap-2">
                  <span className="text-xs font-medium text-muted">Featured</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={project.featured}
                    aria-label={`Toggle Featured for ${project.title}`}
                    disabled={busy}
                    onClick={() => void toggleFeatured(project)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${
                      project.featured ? "bg-sakura" : "border border-line bg-ink-high"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full transition-transform ${
                        project.featured ? "translate-x-6 bg-ink" : "translate-x-1 bg-muted"
                      }`}
                    />
                  </button>
                </label>

                <span
                  className={`liquid-glass-pill rounded-full px-3 py-1 text-xs font-medium ${
                    project.published ? "text-pink-soft" : "text-muted"
                  }`}
                >
                  {project.published ? "Published" : "Draft"}
                </span>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/projects/${project.id}/edit`}
                    aria-label={`Edit ${project.title}`}
                    className="liquid-glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:border-sakura hover:text-pink-soft"
                  >
                    <span className="material-symbols-outlined text-xl" aria-hidden="true">
                      edit
                    </span>
                  </Link>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void deleteProject(project)}
                    aria-label={`Delete ${project.title}`}
                    className="liquid-glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:border-sakura hover:text-pink-soft disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-xl" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
