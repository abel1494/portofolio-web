"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AvatarCropper } from "@/components/portfolio/avatar-cropper";
import { DEFAULT_PORTRAIT_URL } from "@/lib/portfolio-constants";
import { portfolioApi } from "@/lib/portfolio-client";
import type {
  Certificate,
  Experience,
  ProfileSettings,
  Skill,
} from "@/lib/portfolio-types";

function messageOf(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function splitLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function splitComma(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const panelClass = "liquid-glass flex flex-col gap-4 rounded-[24px] p-6 md:p-8";
const inputClass = "glass-input w-full rounded-[12px] px-4 py-2.5 text-[15px]";
const labelClass = "flex flex-col gap-1";
const labelTextClass = "text-xs font-medium text-muted";
const primaryButton =
  "sakura-pill-btn inline-flex items-center justify-center gap-1 rounded-full px-6 py-2.5 text-sm font-medium text-ink transition-all hover:opacity-95 disabled:opacity-60";
const secondaryButton =
  "liquid-glass-pill inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium text-mist transition-colors hover:border-sakura disabled:opacity-60";

export function ExperienceManager() {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [bulletPoints, setBulletPoints] = useState("");
  const [techTags, setTechTags] = useState("");
  const [sortOrder, setSortOrder] = useState(0);

  const load = useCallback(async () => {
    try {
      const response = await portfolioApi<{ experiences: Experience[] }>("/api/admin/experiences");
      setItems(response.experiences);
    } catch (err) {
      setError(messageOf(err, "Unable to load experience."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setRole("");
    setCompany("");
    setDateRange("");
    setBulletPoints("");
    setTechTags("");
    setSortOrder(items.length + 1);
    setEditingId(null);
  }

  function openCreate() {
    setError("");
    setNotice("");
    resetForm();
    setShowForm(true);
  }

  function openEdit(item: Experience) {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setRole(item.role);
    setCompany(item.company);
    setDateRange(item.dateRange);
    setBulletPoints(item.bulletPoints.join("\n"));
    setTechTags(item.techTags.join(", "));
    setSortOrder(item.sortOrder);
    setShowForm(true);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!role.trim() || !company.trim()) {
      setError("Role and company are required.");
      return;
    }

    const payload = {
      role: role.trim(),
      company: company.trim(),
      dateRange: dateRange.trim(),
      bulletPoints: splitLines(bulletPoints),
      techTags: splitComma(techTags),
      sortOrder,
    };

    setSaving(true);
    try {
      if (editingId) {
        const response = await portfolioApi<{ experience: Experience }>(
          `/api/admin/experiences/${editingId}`,
          { method: "PATCH", body: JSON.stringify(payload) },
        );
        setItems((current) =>
          current.map((item) => (item.id === editingId ? response.experience : item)),
        );
        setNotice("Experience updated.");
      } else {
        const response = await portfolioApi<{ experience: Experience }>("/api/admin/experiences", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setItems((current) => [...current, response.experience]);
        setNotice("Experience added.");
      }
      setShowForm(false);
      resetForm();
    } catch (err) {
      setError(messageOf(err, "Unable to save experience."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Experience) {
    if (!window.confirm(`Delete "${item.role}" at ${item.company}?`)) return;
    setError("");
    setNotice("");
    setBusyId(item.id);
    try {
      await portfolioApi<{ ok: boolean }>(`/api/admin/experiences/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) {
        setShowForm(false);
        resetForm();
      }
      setNotice("Experience deleted.");
    } catch (err) {
      setError(messageOf(err, "Unable to delete experience."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
            Experience
          </h1>
          <p className="mt-1 text-sm text-muted">Work history shown in the homepage timeline.</p>
        </div>
        <button type="button" onClick={openCreate} className={primaryButton}>
          + Add Experience
        </button>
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

      {showForm ? (
        <form onSubmit={handleSave} className={panelClass}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold leading-7 text-mist">
              {editingId ? "Edit Experience" : "New Experience"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="text-sm font-medium text-muted hover:text-mist"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className={labelClass}>
              <span className={labelTextClass}>Role</span>
              <input
                type="text"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="IT Developer - Backend Developer"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Company</span>
              <input
                type="text"
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                placeholder="Anteraja (PT Tri Adi Bersama)"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Date Range</span>
              <input
                type="text"
                value={dateRange}
                onChange={(event) => setDateRange(event.target.value)}
                placeholder="Juli – November 2026"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Sort Order</span>
              <input
                type="number"
                value={sortOrder}
                onChange={(event) => setSortOrder(Number(event.target.value))}
                className={inputClass}
              />
            </label>
          </div>

          <label className={labelClass}>
            <span className={labelTextClass}>Bullet Points (one per line)</span>
            <textarea
              rows={5}
              value={bulletPoints}
              onChange={(event) => setBulletPoints(event.target.value)}
              placeholder="Describe key work and impact..."
              className={`${inputClass} resize-y`}
            />
          </label>

          <label className={labelClass}>
            <span className={labelTextClass}>Tech Tags (comma separated)</span>
            <input
              type="text"
              value={techTags}
              onChange={(event) => setTechTags(event.target.value)}
              placeholder="Frappe Framework, Python, REST APIs"
              className={inputClass}
            />
          </label>

          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className={secondaryButton}>
              Discard
            </button>
            <button type="submit" disabled={saving} className={primaryButton}>
              {saving ? "Saving…" : editingId ? "Save Changes" : "Add Experience"}
            </button>
          </div>
        </form>
      ) : null}

      <section aria-label="Experience list" className="flex flex-col gap-4">
        {loading ? (
          <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted">Loading experience…</div>
        ) : null}
        {!loading && items.length === 0 ? (
          <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted">
            No experience entries yet. Add your first role.
          </div>
        ) : null}

        {items.map((item) => (
          <article key={item.id} className="liquid-glass relative overflow-hidden rounded-[24px] border-l-4 border-sakura p-6 md:p-8">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-xl font-semibold leading-7 text-mist">{item.role}</h2>
                  <p className="text-[15px] font-semibold text-pink-soft">{item.company}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {item.dateRange ? (
                    <span className="liquid-glass-pill rounded-full px-4 py-1.5 text-xs font-medium tabular-nums text-pink-light">
                      {item.dateRange}
                    </span>
                  ) : null}
                  <span className="liquid-glass-pill rounded-full px-3 py-1.5 text-xs font-medium text-muted">
                    Order {item.sortOrder}
                  </span>
                </div>
              </div>

              {item.bulletPoints.length > 0 ? (
                <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm leading-6 text-muted">
                  {item.bulletPoints.map((point, index) => (
                    <li key={`${item.id}-${index}`}>{point}</li>
                  ))}
                </ul>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {item.techTags.map((tag) => (
                    <span
                      key={tag}
                      className="liquid-glass-pill rounded-full px-3 py-1 text-xs font-medium text-pink-light"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="liquid-glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:border-sakura hover:text-pink-soft"
                    aria-label={`Edit ${item.role}`}
                  >
                    <span className="material-symbols-outlined text-xl" aria-hidden="true">
                      edit
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => void handleDelete(item)}
                    className="liquid-glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:border-sakura hover:text-pink-soft disabled:opacity-50"
                    aria-label={`Delete ${item.role}`}
                  >
                    <span className="material-symbols-outlined text-xl" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

export function SkillsManager() {
  const [items, setItems] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [category, setCategory] = useState("Core & Frameworks");
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [sortOrder, setSortOrder] = useState(0);

  const load = useCallback(async () => {
    try {
      const response = await portfolioApi<{ skills: Skill[] }>("/api/admin/skills");
      setItems(response.skills);
    } catch (err) {
      setError(messageOf(err, "Unable to load skills."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const categories = Array.from(new Set(items.map((item) => item.category)));
  const groups = categories.map((title) => ({
    title,
    items: items.filter((item) => item.category === title),
  }));

  function resetForm() {
    setCategory(categories[0] ?? "Core & Frameworks");
    setName("");
    setIcon("");
    setSortOrder(items.length + 1);
    setEditingId(null);
  }

  function openCreate() {
    setError("");
    setNotice("");
    resetForm();
    setShowForm(true);
  }

  function openEdit(item: Skill) {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setCategory(item.category);
    setName(item.name);
    setIcon(item.icon);
    setSortOrder(item.sortOrder);
    setShowForm(true);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!category.trim() || !name.trim()) {
      setError("Category and skill name are required.");
      return;
    }

    const payload = {
      category: category.trim(),
      name: name.trim(),
      icon: icon.trim(),
      sortOrder,
    };

    setSaving(true);
    try {
      if (editingId) {
        const response = await portfolioApi<{ skill: Skill }>(`/api/admin/skills/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setItems((current) => current.map((item) => (item.id === editingId ? response.skill : item)));
        setNotice("Skill updated.");
      } else {
        const response = await portfolioApi<{ skill: Skill }>("/api/admin/skills", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setItems((current) => [...current, response.skill]);
        setNotice("Skill added.");
      }
      setShowForm(false);
      resetForm();
    } catch (err) {
      setError(messageOf(err, "Unable to save skill."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Skill) {
    if (!window.confirm(`Delete skill "${item.name}"?`)) return;
    setError("");
    setNotice("");
    setBusyId(item.id);
    try {
      await portfolioApi<{ ok: boolean }>(`/api/admin/skills/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) {
        setShowForm(false);
        resetForm();
      }
      setNotice("Skill deleted.");
    } catch (err) {
      setError(messageOf(err, "Unable to delete skill."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
            Tech Stack
          </h1>
          <p className="mt-1 text-sm text-muted">Skills grouped by category on the homepage.</p>
        </div>
        <button type="button" onClick={openCreate} className={primaryButton}>
          + Add Skill
        </button>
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

      {showForm ? (
        <form onSubmit={handleSave} className={panelClass}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold leading-7 text-mist">
              {editingId ? "Edit Skill" : "New Skill"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="text-sm font-medium text-muted hover:text-mist"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className={labelClass}>
              <span className={labelTextClass}>Category</span>
              <input
                type="text"
                list="skill-category-options"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Core & Frameworks"
                className={inputClass}
              />
              <datalist id="skill-category-options">
                {categories.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Skill Name</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Python"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Icon (Material Symbol name)</span>
              <input
                type="text"
                value={icon}
                onChange={(event) => setIcon(event.target.value)}
                placeholder="terminal"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Sort Order</span>
              <input
                type="number"
                value={sortOrder}
                onChange={(event) => setSortOrder(Number(event.target.value))}
                className={inputClass}
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className={secondaryButton}>
              Discard
            </button>
            <button type="submit" disabled={saving} className={primaryButton}>
              {saving ? "Saving…" : editingId ? "Save Changes" : "Add Skill"}
            </button>
          </div>
        </form>
      ) : null}

      <section aria-label="Skills list" className="flex flex-col gap-6">
        {loading ? (
          <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted">Loading skills…</div>
        ) : null}
        {!loading && items.length === 0 ? (
          <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted">
            No skills yet. Add your first skill.
          </div>
        ) : null}

        {groups.map((group) => (
          <div key={group.title} className={panelClass}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold leading-7 text-mist">{group.title}</h2>
              <span className="text-xs font-medium text-pink-soft">{group.items.length} skills</span>
            </div>
            <div className="flex flex-col gap-2">
              {group.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-ink/30 px-4 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="material-symbols-outlined text-xl text-pink-soft" aria-hidden="true">
                      {item.icon || "verified"}
                    </span>
                    <span className="truncate text-sm font-medium text-mist">{item.name}</span>
                    <span className="text-xs tabular-nums text-muted">#{item.sortOrder}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:border-sakura hover:text-pink-soft"
                      aria-label={`Edit ${item.name}`}
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => void handleDelete(item)}
                      className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:border-sakura hover:text-pink-soft disabled:opacity-50"
                      aria-label={`Delete ${item.name}`}
                    >
                      <span className="material-symbols-outlined text-lg" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

export function CertificatesManager() {
  const [items, setItems] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [credentialUrl, setCredentialUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(0);

  const load = useCallback(async () => {
    try {
      const response = await portfolioApi<{ certificates: Certificate[] }>("/api/admin/certificates");
      setItems(response.certificates);
    } catch (err) {
      setError(messageOf(err, "Unable to load certificates."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function resetForm() {
    setTitle("");
    setIssuer("");
    setDateRange("");
    setSubtitle("");
    setCredentialUrl("");
    setSortOrder(items.length + 1);
    setEditingId(null);
  }

  function openCreate() {
    setError("");
    setNotice("");
    resetForm();
    setShowForm(true);
  }

  function openEdit(item: Certificate) {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setTitle(item.title);
    setIssuer(item.issuer);
    setDateRange(item.dateRange);
    setSubtitle(item.subtitle);
    setCredentialUrl(item.credentialUrl ?? "");
    setSortOrder(item.sortOrder);
    setShowForm(true);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!title.trim() || !issuer.trim()) {
      setError("Title and issuer are required.");
      return;
    }

    const payload = {
      title: title.trim(),
      issuer: issuer.trim(),
      dateRange: dateRange.trim(),
      subtitle: subtitle.trim(),
      credentialUrl: credentialUrl.trim() || null,
      sortOrder,
    };

    setSaving(true);
    try {
      if (editingId) {
        const response = await portfolioApi<{ certificate: Certificate }>(
          `/api/admin/certificates/${editingId}`,
          { method: "PATCH", body: JSON.stringify(payload) },
        );
        setItems((current) =>
          current.map((item) => (item.id === editingId ? response.certificate : item)),
        );
        setNotice("Certificate updated.");
      } else {
        const response = await portfolioApi<{ certificate: Certificate }>("/api/admin/certificates", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setItems((current) => [...current, response.certificate]);
        setNotice("Certificate added.");
      }
      setShowForm(false);
      resetForm();
    } catch (err) {
      setError(messageOf(err, "Unable to save certificate."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Certificate) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setError("");
    setNotice("");
    setBusyId(item.id);
    try {
      await portfolioApi<{ ok: boolean }>(`/api/admin/certificates/${item.id}`, { method: "DELETE" });
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      if (editingId === item.id) {
        setShowForm(false);
        resetForm();
      }
      setNotice("Certificate deleted.");
    } catch (err) {
      setError(messageOf(err, "Unable to delete certificate."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
            Certificates
          </h1>
          <p className="mt-1 text-sm text-muted">
            Education and certification cards on the homepage.
          </p>
        </div>
        <button type="button" onClick={openCreate} className={primaryButton}>
          + Add Certificate
        </button>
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

      {showForm ? (
        <form onSubmit={handleSave} className={panelClass}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold leading-7 text-mist">
              {editingId ? "Edit Certificate" : "New Certificate"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="text-sm font-medium text-muted hover:text-mist"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className={labelClass}>
              <span className={labelTextClass}>Title</span>
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Belajar Fundamental Aplikasi Back-End"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Issuer</span>
              <input
                type="text"
                value={issuer}
                onChange={(event) => setIssuer(event.target.value)}
                placeholder="Dicoding Indonesia"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Date Range</span>
              <input
                type="text"
                value={dateRange}
                onChange={(event) => setDateRange(event.target.value)}
                placeholder="2025"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Sort Order</span>
              <input
                type="number"
                value={sortOrder}
                onChange={(event) => setSortOrder(Number(event.target.value))}
                className={inputClass}
              />
            </label>
          </div>

          <label className={labelClass}>
            <span className={labelTextClass}>Subtitle</span>
            <input
              type="text"
              value={subtitle}
              onChange={(event) => setSubtitle(event.target.value)}
              placeholder="Fakultas Teknologi Industri • GDSC Core Member"
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            <span className={labelTextClass}>Credential URL</span>
            <input
              type="url"
              value={credentialUrl}
              onChange={(event) => setCredentialUrl(event.target.value)}
              placeholder="https://..."
              className={inputClass}
            />
          </label>

          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className={secondaryButton}>
              Discard
            </button>
            <button type="submit" disabled={saving} className={primaryButton}>
              {saving ? "Saving…" : editingId ? "Save Changes" : "Add Certificate"}
            </button>
          </div>
        </form>
      ) : null}

      <section aria-label="Certificates list" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {loading ? (
          <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted md:col-span-2">
            Loading certificates…
          </div>
        ) : null}
        {!loading && items.length === 0 ? (
          <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted md:col-span-2">
            No certificates yet. Add your first credential.
          </div>
        ) : null}

        {items.map((item) => (
          <article key={item.id} className="liquid-glass sakura-top-rim flex flex-col justify-between gap-4 rounded-[18px] p-6">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-medium text-pink-soft">{item.issuer}</span>
                <span className="text-xs tabular-nums text-muted">#{item.sortOrder}</span>
              </div>
              <h2 className="text-base font-semibold leading-6 text-mist">{item.title}</h2>
              {item.subtitle ? <p className="text-[13px] leading-5 text-muted">{item.subtitle}</p> : null}
              {item.dateRange ? (
                <span className="text-xs tabular-nums text-pink-light">{item.dateRange}</span>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-3">
              {item.credentialUrl ? (
                <a
                  href={item.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-pink-soft hover:underline"
                >
                  View Credential ↗
                </a>
              ) : (
                <span className="text-xs text-muted">No external link</span>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:border-sakura hover:text-pink-soft"
                  aria-label={`Edit ${item.title}`}
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    edit
                  </span>
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void handleDelete(item)}
                  className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:border-sakura hover:text-pink-soft disabled:opacity-50"
                  aria-label={`Delete ${item.title}`}
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    delete
                  </span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

export function ProfileManager() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profile, setProfile] = useState<ProfileSettings | null>(null);

  const [headline, setHeadline] = useState("");
  const [lead, setLead] = useState("");
  const [gpa, setGpa] = useState("");
  const [email, setEmail] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [avatarSaving, setAvatarSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    portfolioApi<{ profile: ProfileSettings }>("/api/admin/profile")
      .then((response) => {
        if (!active) return;
        const next = response.profile;
        setProfile(next);
        setHeadline(next.headline);
        setLead(next.lead);
        setGpa(next.gpa);
        setEmail(next.email);
        setGithubUrl(next.githubUrl ?? "");
        setLinkedinUrl(next.linkedinUrl ?? "");
      })
      .catch((err) => {
        if (active) setError(messageOf(err, "Unable to load profile."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!headline.trim() || !lead.trim() || !email.trim()) {
      setError("Headline, lead paragraph, and email are required.");
      return;
    }

    setSaving(true);
    try {
      const response = await portfolioApi<{ profile: ProfileSettings }>("/api/admin/profile", {
        method: "PATCH",
        body: JSON.stringify({
          headline: headline.trim(),
          lead: lead.trim(),
          gpa: gpa.trim(),
          email: email.trim(),
          githubUrl: githubUrl.trim() || null,
          linkedinUrl: linkedinUrl.trim() || null,
        }),
      });
      setProfile(response.profile);
      setNotice("Profile saved.");
    } catch (err) {
      setError(messageOf(err, "Unable to save profile."));
    } finally {
      setSaving(false);
    }
  }

  async function handleCvUpload(file: File) {
    setError("");
    setNotice("");
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      setError("CV must be a PDF file.");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await portfolioApi<{ profile: ProfileSettings }>("/api/admin/profile/cv", {
        method: "POST",
        body: form,
      });
      setProfile(response.profile);
      setNotice("CV uploaded.");
    } catch (err) {
      setError(messageOf(err, "Unable to upload CV."));
    } finally {
      setUploading(false);
    }
  }

  async function handleCvDelete() {
    if (!window.confirm("Remove the uploaded CV?")) return;
    setError("");
    setNotice("");
    setUploading(true);
    try {
      const response = await portfolioApi<{ profile: ProfileSettings }>("/api/admin/profile/cv", {
        method: "DELETE",
      });
      setProfile(response.profile);
      setNotice("CV removed.");
    } catch (err) {
      setError(messageOf(err, "Unable to remove CV."));
    } finally {
      setUploading(false);
    }
  }

  function handleAvatarFile(file: File) {
    setError("");
    setNotice("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Profile photo must be a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError("Image is too large. Maximum size is 20MB.");
      return;
    }
    setCropFile(file);
  }

  async function handleAvatarCropSave(blob: Blob) {
    setError("");
    setNotice("");
    setAvatarSaving(true);
    try {
      const form = new FormData();
      const extension = blob.type === "image/webp" ? "webp" : "jpg";
      form.append("file", blob, `avatar.${extension}`);
      const response = await portfolioApi<{ profile: ProfileSettings }>("/api/admin/profile/avatar", {
        method: "POST",
        body: form,
      });
      setProfile(response.profile);
      setCropFile(null);
      setNotice("Profile photo updated.");
    } catch (err) {
      setError(messageOf(err, "Unable to upload profile photo."));
    } finally {
      setAvatarSaving(false);
    }
  }

  async function handleAvatarDelete() {
    if (!window.confirm("Reset profile photo to the default portrait?")) return;
    setError("");
    setNotice("");
    setAvatarSaving(true);
    try {
      const response = await portfolioApi<{ profile: ProfileSettings }>("/api/admin/profile/avatar", {
        method: "DELETE",
      });
      setProfile(response.profile);
      setNotice("Profile photo reset to default.");
    } catch (err) {
      setError(messageOf(err, "Unable to reset profile photo."));
    } finally {
      setAvatarSaving(false);
    }
  }

  if (loading) {
    return <div className="liquid-glass rounded-[18px] p-6 text-sm text-muted">Loading profile…</div>;
  }

  return (
    <>
      <header>
        <h1 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
          Profile &amp; CV
        </h1>
        <p className="mt-1 text-sm text-muted">
          Hero copy, profile photo, contact links, and downloadable CV.
        </p>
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
        <form onSubmit={handleSave} className={panelClass}>
          <h2 className="text-xl font-semibold leading-7 text-mist">Homepage Hero</h2>

          <label className={labelClass}>
            <span className={labelTextClass}>Headline</span>
            <textarea
              rows={2}
              value={headline}
              onChange={(event) => setHeadline(event.target.value)}
              className={`${inputClass} resize-none`}
            />
          </label>

          <label className={labelClass}>
            <span className={labelTextClass}>Lead Paragraph</span>
            <textarea
              rows={4}
              value={lead}
              onChange={(event) => setLead(event.target.value)}
              className={`${inputClass} resize-y`}
            />
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className={labelClass}>
              <span className={labelTextClass}>GPA</span>
              <input
                type="text"
                value={gpa}
                onChange={(event) => setGpa(event.target.value)}
                placeholder="3.93"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>GitHub URL</span>
              <input
                type="url"
                value={githubUrl}
                onChange={(event) => setGithubUrl(event.target.value)}
                placeholder="https://github.com/username"
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              <span className={labelTextClass}>LinkedIn URL</span>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(event) => setLinkedinUrl(event.target.value)}
                placeholder="https://linkedin.com/in/username"
                className={inputClass}
              />
            </label>
          </div>

          <div className="flex items-center justify-end">
            <button type="submit" disabled={saving} className={primaryButton}>
              {saving ? "Saving…" : "Save Profile"}
            </button>
          </div>
        </form>

        <div className="flex flex-col gap-6">
          <section className="liquid-glass-sakura flex flex-col gap-4 rounded-[24px] p-6 md:p-8">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold leading-7 text-mist">Profile Photo</h2>
              <p className="text-[13px] leading-5 text-muted">
                Portrait shown in the homepage hero. Crop is locked to a 4:5 frame.
              </p>
            </div>

            <div className="mx-auto w-full max-w-[260px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] border border-line bg-ink-low">
                <img
                  src={profile?.avatarUrl || DEFAULT_PORTRAIT_URL}
                  alt="Profile photo preview"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col items-center gap-1 text-center">
              <span className="text-xs font-medium text-pink-light">
                {profile?.avatarUrl ? "Custom photo from R2" : "Using default portrait"}
              </span>
              <span className="text-[11px] text-muted">4:5 portrait · JPG, PNG, or WebP</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={avatarSaving}
                onClick={() => avatarInputRef.current?.click()}
                className={primaryButton}
              >
                {avatarSaving ? "Uploading…" : "Upload / Change Photo"}
              </button>
              {profile?.avatarUrl ? (
                <button
                  type="button"
                  disabled={avatarSaving}
                  onClick={() => void handleAvatarDelete()}
                  className={secondaryButton}
                >
                  Reset Photo
                </button>
              ) : null}
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) handleAvatarFile(file);
                }}
              />
            </div>
          </section>

          <section className="liquid-glass-sakura flex flex-col gap-4 rounded-[24px] p-6 md:p-8">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold leading-7 text-mist">Curriculum Vitae</h2>
              <p className="text-[13px] leading-5 text-muted">
                Upload a PDF. It is stored in R2 and linked from every Download CV button.
              </p>
            </div>

            <div className="flex flex-col items-center gap-2 rounded-[18px] border border-dashed border-sakura/60 bg-ink/40 p-6 text-center">
              <span className="material-symbols-outlined text-3xl text-pink-soft" aria-hidden="true">
                picture_as_pdf
              </span>
              {profile?.cvUrl ? (
                <>
                  <span className="text-sm font-medium text-mist">CV is live on the homepage</span>
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-pink-soft hover:underline"
                  >
                    Open current PDF ↗
                  </a>
                </>
              ) : (
                <span className="text-sm text-muted">No CV uploaded yet</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className={primaryButton}
              >
                {uploading ? "Uploading…" : profile?.cvUrl ? "Replace CV" : "Upload CV"}
              </button>
              {profile?.cvUrl ? (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => void handleCvDelete()}
                  className={secondaryButton}
                >
                  Remove CV
                </button>
              ) : null}
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void handleCvUpload(file);
                }}
              />
            </div>
            <span className="text-[11px] text-muted">PDF only · up to 10MB</span>
          </section>
        </div>
      </div>

      {cropFile ? (
        <AvatarCropper
          key={`${cropFile.name}-${cropFile.lastModified}`}
          file={cropFile}
          saving={avatarSaving}
          error={error}
          onCancel={() => {
            setCropFile(null);
            setError("");
          }}
          onSave={handleAvatarCropSave}
        />
      ) : null}
    </>
  );
}
