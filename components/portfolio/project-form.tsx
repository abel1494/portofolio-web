"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { portfolioApi } from "@/lib/portfolio-client";
import type { PortfolioProject, ProjectMedia } from "@/lib/portfolio-types";

interface ProjectFormProps {
  mode: "create" | "edit";
  projectId?: number;
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mergeTags(raw: string, existing: string[]) {
  const next = [...existing];
  for (const item of raw.split(",")) {
    const value = item.trim();
    if (!value) continue;
    if (!next.some((tag) => tag.toLowerCase() === value.toLowerCase())) next.push(value);
  }
  return next;
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 flex-none items-center rounded-full transition-colors ${
        checked ? "bg-sakura" : "border border-line bg-ink-high"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full transition-transform ${
          checked ? "translate-x-6 bg-ink" : "translate-x-1 bg-muted"
        }`}
      />
    </button>
  );
}

export function ProjectForm({ mode, projectId }: ProjectFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [shortDescription, setShortDescription] = useState("");
  const [fullDescription, setFullDescription] = useState("");
  const [techStack, setTechStack] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(mode === "create" ? false : true);
  const [media, setMedia] = useState<ProjectMedia[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const thumbInputRef = useRef<HTMLInputElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode !== "edit" || !projectId) return;
    let active = true;
    portfolioApi<{ project: PortfolioProject }>(`/api/admin/projects/${projectId}`)
      .then((response) => {
        if (!active) return;
        const project = response.project;
        setTitle(project.title);
        setSlug(project.slug);
        setShortDescription(project.shortDescription);
        setFullDescription(project.fullDescription);
        setTechStack(project.techStack);
        setLiveUrl(project.liveUrl ?? "");
        setRepoUrl(project.repoUrl ?? "");
        setThumbnailUrl(project.thumbnailUrl);
        setFeatured(project.featured);
        setPublished(project.published);
        setSlugTouched(true);
        setMedia(project.media ?? []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load project.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, projectId]);

  const headerTitle = useMemo(() => {
    if (mode === "create") return "New Project";
    if (!title.trim()) return "Edit Project";
    return `Edit Project: ${title.trim()}`;
  }, [mode, title]);

  function addTag(raw = tagInput) {
    if (!raw.trim()) return;
    setTechStack((current) => mergeTags(raw, current));
    setTagInput("");
  }

  async function saveProject(publishOverride?: boolean) {
    setError("");
    setNotice("");
    if (!title.trim()) {
      setError("Project title is required.");
      return;
    }
    if (!shortDescription.trim()) {
      setError("Short description is required.");
      return;
    }

    const effectiveTechStack = mergeTags(tagInput, techStack);
    const nextPublished = publishOverride === undefined ? published : publishOverride;
    const payload = {
      title: title.trim(),
      slug: (slug.trim() || slugify(title)).trim(),
      shortDescription: shortDescription.trim(),
      fullDescription,
      techStack: effectiveTechStack,
      liveUrl: liveUrl.trim() || null,
      repoUrl: repoUrl.trim() || null,
      featured,
      published: nextPublished,
    };

    setSaving(true);
    try {
      if (mode === "create" || !projectId) {
        const response = await portfolioApi<{ project: PortfolioProject }>("/api/admin/projects", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        router.replace(`/admin/projects/${response.project.id}/edit`);
      } else {
        const response = await portfolioApi<{ project: PortfolioProject }>(
          `/api/admin/projects/${projectId}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          },
        );
        setTitle(response.project.title);
        setSlug(response.project.slug);
        setFeatured(response.project.featured);
        setPublished(response.project.published);
        setTechStack(response.project.techStack);
        setTagInput("");
        setNotice("Project saved.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleThumbnailFile(file: File) {
    if (!projectId) {
      setError("Save the project first to upload a thumbnail.");
      return;
    }
    setError("");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await portfolioApi<{ project: PortfolioProject }>(
        `/api/admin/projects/${projectId}/thumbnail`,
        { method: "POST", body: form },
      );
      setThumbnailUrl(response.project.thumbnailUrl);
      setMedia(response.project.media ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload thumbnail.");
    } finally {
      setUploading(false);
    }
  }

  async function removeThumbnail() {
    if (!projectId) {
      setThumbnailUrl(null);
      return;
    }
    setError("");
    setUploading(true);
    try {
      const response = await portfolioApi<{ project: PortfolioProject }>(
        `/api/admin/projects/${projectId}`,
        { method: "PATCH", body: JSON.stringify({ thumbnailUrl: null }) },
      );
      setThumbnailUrl(response.project.thumbnailUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove thumbnail.");
    } finally {
      setUploading(false);
    }
  }

  async function handleMediaFiles(files: FileList | File[]) {
    if (!projectId) {
      setError("Save the project first to upload media.");
      return;
    }
    const list = Array.from(files);
    if (list.length === 0) return;
    setError("");
    setUploading(true);
    try {
      for (const file of list) {
        const form = new FormData();
        form.append("file", file);
        form.append("type", file.type.startsWith("video/") ? "video" : "image");
        const response = await portfolioApi<{ media: ProjectMedia }>(
          `/api/admin/projects/${projectId}/media`,
          { method: "POST", body: form },
        );
        setMedia((current) => [...current, response.media]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload media.");
    } finally {
      setUploading(false);
    }
  }

  async function removeMedia(mediaId: number) {
    setError("");
    setUploading(true);
    try {
      await portfolioApi<{ ok: boolean }>(`/api/admin/media/${mediaId}`, { method: "DELETE" });
      setMedia((current) => current.filter((item) => item.id !== mediaId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete media.");
    } finally {
      setUploading(false);
    }
  }

  async function persistOrder(next: ProjectMedia[]) {
    setMedia(next);
    if (!projectId) return;
    try {
      await portfolioApi<{ ok: boolean }>(`/api/admin/projects/${projectId}/media/reorder`, {
        method: "PUT",
        body: JSON.stringify({ ids: next.map((item) => item.id) }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reorder media.");
    }
  }

  function moveMedia(fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= media.length || fromIndex === toIndex) return;
    const next = [...media];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    void persistOrder(next);
  }

  if (loading) {
    return (
      <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted">Loading project…</div>
    );
  }

  return (
    <>
      <header className="pt-0">
        <div className="liquid-glass-sakura flex flex-wrap items-center justify-between gap-4 rounded-full px-6 py-2.5">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/admin" className="text-sm font-medium text-pink-soft hover:text-pink-light">
              ← Back to Projects
            </Link>
            <span className="hidden text-line sm:inline" aria-hidden="true">
              |
            </span>
            <h1 className="text-base font-semibold text-mist">{headerTitle}</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => void saveProject(false)}
              className="liquid-glass-pill inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium text-mist transition-colors hover:border-sakura disabled:opacity-60"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving || uploading}
              onClick={() => void saveProject(true)}
              className="sakura-pill-btn inline-flex items-center justify-center rounded-full px-6 py-2 text-sm font-medium text-ink transition-all hover:opacity-95 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Publish Project"}
            </button>
          </div>
        </div>
      </header>

      {error ? (
        <div role="alert" className="rounded-[12px] border border-sakura/40 bg-sakura/10 px-4 py-3 text-sm text-pink-soft">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div role="status" className="rounded-[12px] border border-pink-soft/30 bg-pink-soft/10 px-4 py-3 text-sm text-pink-light">
          {notice}
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="flex flex-col gap-6">
          <section className="liquid-glass flex flex-col gap-4 rounded-[24px] p-8">
            <h2 className="text-xl font-semibold leading-7 text-mist">Basic Info</h2>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Project Title</span>
              <input
                type="text"
                value={title}
                onChange={(event) => {
                  const value = event.target.value;
                  setTitle(value);
                  if (!slugTouched) setSlug(slugify(value));
                }}
                placeholder="Caelum Urban Stay"
                className="glass-input w-full rounded-[12px] px-4 py-2.5 text-[15px]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Slug</span>
              <input
                type="text"
                value={slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setSlug(event.target.value);
                }}
                placeholder="caelum-urban-stay"
                className="glass-input w-full rounded-[12px] px-4 py-2.5 text-[15px] text-pink-soft"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Short Description (Homepage Card)</span>
              <textarea
                rows={2}
                value={shortDescription}
                onChange={(event) => setShortDescription(event.target.value)}
                placeholder="Full-stack hotel management system with real-time KDS, Guest PWA, and Flutter Staff App."
                className="glass-input w-full resize-none rounded-[12px] px-4 py-2.5 text-[15px]"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Full Work Description</span>
              <textarea
                rows={9}
                value={fullDescription}
                onChange={(event) => setFullDescription(event.target.value)}
                placeholder="Describe the problem, architecture, and key features built."
                className="glass-input w-full rounded-[12px] px-4 py-2.5 text-[15px]"
              />
            </label>
          </section>

          <section className="liquid-glass flex flex-col gap-4 rounded-[24px] p-8">
            <h2 className="text-xl font-semibold leading-7 text-mist">Links &amp; Tech Stack</h2>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-muted">Tech Stack</span>
              <div className="glass-input flex flex-wrap items-center gap-2 rounded-[12px] p-2">
                {techStack.map((tag) => (
                  <span
                    key={tag}
                    className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-pink-soft"
                  >
                    {tag}
                    <button
                      type="button"
                      aria-label={`Remove ${tag}`}
                      onClick={() => setTechStack((current) => current.filter((item) => item !== tag))}
                      className="text-pink-soft transition-colors hover:text-mist"
                    >
                      ×
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={tagInput}
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === ",") {
                      event.preventDefault();
                      addTag();
                    }
                    if (event.key === "Backspace" && !tagInput && techStack.length > 0) {
                      setTechStack((current) => current.slice(0, -1));
                    }
                  }}
                  onBlur={() => addTag()}
                  placeholder="Add tag..."
                  aria-label="Add technology tag"
                  className="min-w-[100px] flex-1 border-0 bg-transparent p-1 text-[13px] text-mist outline-none placeholder:text-muted"
                />
              </div>
              <span className="text-[11px] text-muted">Press Enter or comma to add a tag.</span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted">Live Demo URL</span>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(event) => setLiveUrl(event.target.value)}
                  placeholder="https://example.com"
                  className="glass-input w-full rounded-[12px] px-4 py-2.5 text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted">GitHub Repo URL</span>
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(event) => setRepoUrl(event.target.value)}
                  placeholder="https://github.com/username/repo"
                  className="glass-input w-full rounded-[12px] px-4 py-2.5 text-[13px]"
                />
              </label>
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section className="liquid-glass flex flex-col gap-4 rounded-[24px] p-8">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold leading-7 text-mist">Project Thumbnail</h2>
              <p className="text-[13px] leading-5 text-muted">16:9 cover image shown on the homepage card</p>
            </div>

            <div className="group relative aspect-video overflow-hidden rounded-[18px] border border-line bg-ink-low">
              {thumbnailUrl ? (
                <img src={thumbnailUrl} alt="Project thumbnail" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
                  <span className="material-symbols-outlined text-3xl">image</span>
                  <span className="text-xs">No thumbnail selected</span>
                </div>
              )}
              {thumbnailUrl ? (
                <button
                  type="button"
                  aria-label="Remove project thumbnail"
                  onClick={() => void removeThumbnail()}
                  disabled={uploading}
                  className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-ink/85 text-mist transition-colors hover:text-pink-soft disabled:opacity-60"
                >
                  ×
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => thumbInputRef.current?.click()}
                disabled={!projectId || uploading}
                className="liquid-glass-pill absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3.5 py-1.5 text-xs font-medium text-mist transition-colors hover:text-pink-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  image
                </span>
                {uploading ? "Uploading…" : projectId ? "Replace Image" : "Save First"}
              </button>
              <input
                ref={thumbInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void handleThumbnailFile(file);
                }}
              />
            </div>
          </section>

          <section className="liquid-glass-sakura flex flex-col gap-4 rounded-[24px] p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold leading-7 text-mist">
                Media Gallery (Swipe Carousel)
              </h2>
              <span className="flex-none text-xs font-medium text-pink-soft">R2 Storage</span>
            </div>

            <button
              type="button"
              onClick={() => mediaInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (event.dataTransfer.files.length > 0) void handleMediaFiles(event.dataTransfer.files);
              }}
              disabled={!projectId || uploading}
              className="flex cursor-pointer flex-col items-center gap-1 rounded-[12px] border border-dashed border-sakura/60 bg-ink/40 p-6 text-center transition-colors hover:border-sakura disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-2xl text-pink-soft" aria-hidden="true">
                cloud_upload
              </span>
              <span className="text-[13px] leading-5 text-mist">
                {projectId ? "Drop images or MP4 video here" : "Save project first to upload media"}
              </span>
              <span className="text-[11px] text-muted">
                Click to browse · images up to 10MB · video up to 100MB
              </span>
            </button>
            <input
              ref={mediaInputRef}
              type="file"
              multiple
              accept="image/*,video/mp4,video/webm"
              className="hidden"
              onChange={(event) => {
                const files = event.target.files;
                if (files) void handleMediaFiles(files);
                event.target.value = "";
              }}
            />

            {media.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {media.map((slide, index) => {
                    const preview = slide.type === "video" ? slide.thumbnailUrl : slide.url;
                    return (
                      <div
                        key={slide.id}
                        draggable
                        onDragStart={(event) => {
                          setDragIndex(index);
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => {
                          event.preventDefault();
                          if (dragIndex !== null && dragIndex !== index) {
                            moveMedia(dragIndex, index);
                          }
                          setDragIndex(null);
                        }}
                        onDragEnd={() => setDragIndex(null)}
                        className={`relative aspect-video overflow-hidden rounded-[8px] border bg-ink-low ${
                          dragIndex === index ? "border-sakura opacity-60" : "border-line"
                        }`}
                      >
                        {preview ? (
                          <img src={preview} alt={slide.altText ?? `Slide ${index + 1}`} className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center">
                            <img src="/assets/logo-as.png" alt="" className="h-11 w-11 rounded-lg object-contain" />
                          </span>
                        )}
                        {slide.type === "video" ? (
                          <span className="absolute inset-0 flex items-center justify-center bg-ink/40 text-2xl text-mist">
                            ▶
                          </span>
                        ) : null}
                        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-ink/85 px-2 py-0.5 text-[11px] font-medium text-pink-light">
                          {slide.type === "video" ? "MP4" : "IMG"}
                        </span>
                        <span
                          className="material-symbols-outlined absolute bottom-1.5 right-1.5 cursor-grab rounded bg-ink/75 p-0.5 text-base text-mist"
                          aria-hidden="true"
                        >
                          drag_indicator
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove slide ${index + 1}`}
                          disabled={uploading}
                          onClick={() => void removeMedia(slide.id)}
                          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/85 text-mist transition-colors hover:text-pink-soft disabled:opacity-60"
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted">Drag thumbnails to reorder carousel slides.</p>
              </>
            ) : (
              <p className="text-[11px] text-muted">No media yet. Upload photos or an MP4 walkthrough.</p>
            )}
          </section>

          <section className="liquid-glass flex flex-col gap-4 rounded-[24px] p-8">
            <h2 className="text-xl font-semibold leading-7 text-mist">Visibility</h2>

            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col">
                <span className="text-base font-semibold leading-6 text-mist">Featured on Homepage</span>
                <span className="text-[13px] leading-5 text-muted">Shows in 01, 02, 03 grid</span>
              </div>
              <Toggle checked={featured} onChange={setFeatured} label="Featured on Homepage" />
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
              <span className="text-base font-semibold leading-6 text-mist">Published</span>
              <Toggle checked={published} onChange={setPublished} label="Published" />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
