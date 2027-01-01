const encoder = new TextEncoder();
const decoder = new TextDecoder();

interface ProjectRow {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  tech_stack: string;
  live_url: string | null;
  repo_url: string | null;
  thumbnail_url: string | null;
  thumbnail_key: string | null;
  featured: number;
  published: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  media_count?: number;
  image_count?: number;
  video_count?: number;
}

interface MediaRow {
  id: number;
  project_id: number;
  type: "image" | "video";
  url: string;
  r2_key: string | null;
  thumbnail_url: string | null;
  alt_text: string | null;
  sort_order: number;
  created_at: string;
}

interface ExperienceRow {
  id: number;
  role: string;
  company: string;
  date_range: string;
  bullet_points: string;
  tech_tags: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface SkillRow {
  id: number;
  category: string;
  name: string;
  icon: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface CertificateRow {
  id: number;
  title: string;
  issuer: string;
  date_range: string;
  subtitle: string;
  credential_url: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface ProfileRow {
  id: number;
  headline: string;
  lead: string;
  gpa: string;
  cv_url: string | null;
  cv_key: string | null;
  avatar_url: string | null;
  avatar_key: string | null;
  email: string;
  github_url: string | null;
  linkedin_url: string | null;
  updated_at: string;
}

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders,
    },
  });
}

function errorResponse(message: string, status = 400) {
  return json({ error: message }, status);
}

function corsHeaders(request: Request, env: Env) {
  const headers = new Headers();
  const origin = request.headers.get("Origin");
  const allowed = (env.CORS_ORIGINS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (origin && (allowed.includes("*") || allowed.includes(origin))) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Vary", "Origin");
  }

  headers.set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type,Accept");
  return headers;
}

function withCors(response: Response, request: Request, env: Env) {
  const headers = new Headers(response.headers);
  corsHeaders(request, env).forEach((value, key) => headers.set(key, value));
  return new Response(response.body, { status: response.status, headers });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readJson(request: Request) {
  try {
    return (await request.json()) as unknown;
  } catch {
    return null;
  }
}

function parseTechStack(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) return parseTechStack(parsed);
    } catch {
      return trimmed
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function parseBulletPoints(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (Array.isArray(parsed)) return parseBulletPoints(parsed);
    } catch {
      return value
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function normalizeSlug(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toBoolean(value: unknown) {
  return value === true || value === 1 || value === "1" || value === "true";
}

function toDatabaseBoolean(value: unknown) {
  return toBoolean(value) ? 1 : 0;
}

function nullableString(value: unknown) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function requiredString(value: unknown, field: string, status = 400) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(`${field} is required`, status);
  }
  return value.trim();
}

class ApiError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

function serializeProject(row: ProjectRow) {
  const project: Record<string, unknown> = {
    id: row.id,
    title: row.title,
    slug: row.slug,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    techStack: parseTechStack(row.tech_stack),
    liveUrl: row.live_url,
    repoUrl: row.repo_url,
    thumbnailUrl: row.thumbnail_url,
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  if (row.media_count !== undefined) {
    project.mediaCount = Number(row.media_count ?? 0);
    project.imageCount = Number(row.image_count ?? 0);
    project.videoCount = Number(row.video_count ?? 0);
  }

  return project;
}

function serializeMedia(row: MediaRow) {
  return {
    id: row.id,
    projectId: row.project_id,
    type: row.type,
    url: row.url,
    thumbnailUrl: row.thumbnail_url,
    altText: row.alt_text,
    sortOrder: row.sort_order,
  };
}

function serializeExperience(row: ExperienceRow) {
  return {
    id: row.id,
    role: row.role,
    company: row.company,
    dateRange: row.date_range,
    bulletPoints: parseBulletPoints(row.bullet_points),
    techTags: parseTechStack(row.tech_tags),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function serializeSkill(row: SkillRow) {
  return {
    id: row.id,
    category: row.category,
    name: row.name,
    icon: row.icon,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function serializeCertificate(row: CertificateRow) {
  return {
    id: row.id,
    title: row.title,
    issuer: row.issuer,
    dateRange: row.date_range,
    subtitle: row.subtitle,
    credentialUrl: row.credential_url,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function serializeProfile(row: ProfileRow) {
  return {
    id: row.id,
    headline: row.headline,
    lead: row.lead,
    gpa: row.gpa,
    cvUrl: row.cv_url,
    avatarUrl: row.avatar_url,
    email: row.email,
    githubUrl: row.github_url,
    linkedinUrl: row.linkedin_url,
    updatedAt: row.updated_at,
  };
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function signValue(secret: string, value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return bytesToBase64Url(new Uint8Array(signature));
}

async function createSessionToken(email: string, secret: string) {
  const payload = bytesToBase64Url(
    encoder.encode(JSON.stringify({ email, exp: Math.floor(Date.now() / 1000) + 86400 })),
  );
  const signature = await signValue(secret, payload);
  return `${payload}.${signature}`;
}

async function verifySessionToken(token: string, secret: string) {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = await signValue(secret, payload);
  if (expected !== signature) return null;

  try {
    const parsed = JSON.parse(decoder.decode(base64UrlToBytes(payload))) as unknown;
    if (!isRecord(parsed) || typeof parsed.email !== "string" || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return parsed.email;
  } catch {
    return null;
  }
}

function readCookie(request: Request, name: string) {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

async function constantTimeEqual(left: string, right: string) {
  const leftHash = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(left)));
  const rightHash = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(right)));
  let difference = 0;
  for (let index = 0; index < leftHash.length; index += 1) {
    difference |= leftHash[index] ^ rightHash[index];
  }
  return difference === 0;
}

async function currentAdmin(request: Request, env: Env) {
  if (!env.SESSION_SECRET) return null;
  const token = readCookie(request, "portfolio_session");
  if (!token) return null;
  return verifySessionToken(token, env.SESSION_SECRET);
}

function mediaUrl(env: Env, request: Request, key: string) {
  const base = (env.R2_PUBLIC_BASE_URL ?? "").trim().replace(/\/+$/, "");
  if (base) return `${base}/${key}`;
  return `${new URL(request.url).origin}/media/${key}`;
}

function safeFileName(name: string) {
  const cleaned = name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "");
  return cleaned || "upload";
}

function getUploadFile(form: FormData, field = "file") {
  const value = form.get(field);
  if (!value || typeof value === "string") return null;
  if (typeof (value as File).arrayBuffer !== "function") return null;
  return value as File;
}

function validateMediaMime(type: "image" | "video", mime: string) {
  if (type === "video") {
    return ["video/mp4", "video/webm"].includes(mime);
  }
  return ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"].includes(mime);
}

async function getProjectOrThrow(env: Env, id: number) {
  const row = await env.DB.prepare("SELECT * FROM projects WHERE id = ?").bind(id).first<ProjectRow>();
  if (!row) throw new ApiError("Project not found", 404);
  return row;
}

async function listAdminProjects(env: Env) {
  const rows = await env.DB.prepare(
    `SELECT p.*,
      (SELECT COUNT(*) FROM project_media m WHERE m.project_id = p.id) AS media_count,
      (SELECT COUNT(*) FROM project_media m WHERE m.project_id = p.id AND m.type = 'image') AS image_count,
      (SELECT COUNT(*) FROM project_media m WHERE m.project_id = p.id AND m.type = 'video') AS video_count
    FROM projects p
    ORDER BY p.featured DESC, p.sort_order ASC, p.created_at DESC`,
  ).all<ProjectRow>();
  return rows.results.map(serializeProject);
}

async function getProjectWithMedia(env: Env, id: number) {
  const project = await getProjectOrThrow(env, id);
  const media = await env.DB.prepare(
    "SELECT * FROM project_media WHERE project_id = ? ORDER BY sort_order ASC, id ASC",
  )
    .bind(id)
    .all<MediaRow>();
  return { ...serializeProject(project), media: media.results.map(serializeMedia) };
}

async function createProject(request: Request, env: Env) {
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");

  const title = requiredString(body.title, "Title");
  const slug = normalizeSlug(typeof body.slug === "string" && body.slug.trim() ? body.slug : title);
  if (!slug) throw new ApiError("Slug is required");
  const shortDescription = requiredString(body.shortDescription, "Short description");
  const fullDescription = typeof body.fullDescription === "string" ? body.fullDescription : "";
  const techStack = JSON.stringify(parseTechStack(body.techStack));
  const liveUrl = nullableString(body.liveUrl);
  const repoUrl = nullableString(body.repoUrl);
  const thumbnailUrl = nullableString(body.thumbnailUrl);
  const featured = toDatabaseBoolean(body.featured);
  const published = body.published === undefined ? 1 : toDatabaseBoolean(body.published);
  const sortOrder = typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder) ? body.sortOrder : 0;

  try {
    const result = await env.DB.prepare(
      `INSERT INTO projects (
        title, slug, short_description, full_description, tech_stack, live_url, repo_url,
        thumbnail_url, featured, published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        title,
        slug,
        shortDescription,
        fullDescription,
        techStack,
        liveUrl,
        repoUrl,
        thumbnailUrl,
        featured,
        published,
        sortOrder,
      )
      .run();

    const row = await getProjectOrThrow(env, Number(result.meta.last_row_id));
    return { ...serializeProject(row), media: [] };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && /unique/i.test(error.message)) {
      throw new ApiError("A project with this slug already exists", 409);
    }
    throw error;
  }
}

async function updateProject(request: Request, env: Env, id: number) {
  const existing = await getProjectOrThrow(env, id);
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");

  const updates: string[] = [];
  const values: unknown[] = [];
  const add = (column: string, value: unknown) => {
    updates.push(`${column} = ?`);
    values.push(value);
  };

  if ("title" in body) add("title", requiredString(body.title, "Title"));
  if ("slug" in body) {
    const slug = normalizeSlug(requiredString(body.slug, "Slug"));
    if (!slug) throw new ApiError("Slug is required");
    add("slug", slug);
  }
  if ("shortDescription" in body) {
    add("short_description", requiredString(body.shortDescription, "Short description"));
  }
  if ("fullDescription" in body) {
    add("full_description", typeof body.fullDescription === "string" ? body.fullDescription : "");
  }
  if ("techStack" in body) add("tech_stack", JSON.stringify(parseTechStack(body.techStack)));
  if ("liveUrl" in body) add("live_url", nullableString(body.liveUrl));
  if ("repoUrl" in body) add("repo_url", nullableString(body.repoUrl));
  if ("thumbnailUrl" in body) {
    const nextThumbnail = nullableString(body.thumbnailUrl);
    if (nextThumbnail !== existing.thumbnail_url) {
      add("thumbnail_url", nextThumbnail);
      add("thumbnail_key", null);
      if (existing.thumbnail_key && env.MEDIA) await env.MEDIA.delete(existing.thumbnail_key);
    }
  }
  if ("featured" in body) add("featured", toDatabaseBoolean(body.featured));
  if ("published" in body) add("published", toDatabaseBoolean(body.published));
  if ("sortOrder" in body) {
    add("sort_order", typeof body.sortOrder === "number" && Number.isFinite(body.sortOrder) ? body.sortOrder : 0);
  }

  if (updates.length > 0) {
    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);
    try {
      await env.DB.prepare(`UPDATE projects SET ${updates.join(", ")} WHERE id = ?`)
        .bind(...values)
        .run();
    } catch (error) {
      if (error instanceof Error && /unique/i.test(error.message)) {
        throw new ApiError("A project with this slug already exists", 409);
      }
      throw error;
    }
  }

  return getProjectWithMedia(env, id);
}

async function deleteProject(env: Env, id: number) {
  const project = await getProjectOrThrow(env, id);
  const media = await env.DB.prepare("SELECT r2_key FROM project_media WHERE project_id = ?")
    .bind(id)
    .all<{ r2_key: string | null }>();
  const keys = [project.thumbnail_key, ...media.results.map((item) => item.r2_key)].filter(
    (key): key is string => Boolean(key),
  );
  if (keys.length > 0 && env.MEDIA) await env.MEDIA.delete(keys);
  await env.DB.prepare("DELETE FROM project_media WHERE project_id = ?").bind(id).run();
  await env.DB.prepare("DELETE FROM projects WHERE id = ?").bind(id).run();
}

async function uploadProjectMedia(request: Request, env: Env, projectId: number) {
  await getProjectOrThrow(env, projectId);
  if (!env.MEDIA) throw new ApiError("R2 bucket is not configured", 500);
  const form = await request.formData();
  const file = getUploadFile(form);
  if (!file) throw new ApiError("File is required");

  const requestedType = form.get("type");
  const type: "image" | "video" = requestedType === "video" || file.type.startsWith("video/") ? "video" : "image";
  const mime = file.type || (type === "video" ? "video/mp4" : "image/jpeg");
  if (!validateMediaMime(type, mime)) throw new ApiError("Unsupported media type");

  const maxBytes = type === "video" ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size > maxBytes) throw new ApiError("File is too large", 413);

  const key = `projects/${projectId}/${crypto.randomUUID()}-${safeFileName(file.name || "upload")}`;
  await env.MEDIA.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: mime },
  });

  const altValue = form.get("altText");
  const altText = typeof altValue === "string" && altValue.trim() ? altValue.trim() : file.name || null;
  const posterValue = form.get("thumbnailUrl");
  const thumbnailUrl = typeof posterValue === "string" && posterValue.trim() ? posterValue.trim() : null;

  const result = await env.DB.prepare(
    `INSERT INTO project_media (project_id, type, url, r2_key, thumbnail_url, alt_text, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM project_media WHERE project_id = ?))`,
  )
    .bind(projectId, type, mediaUrl(env, request, key), key, thumbnailUrl, altText, projectId)
    .run();

  const row = await env.DB.prepare("SELECT * FROM project_media WHERE id = ?")
    .bind(Number(result.meta.last_row_id))
    .first<MediaRow>();
  if (!row) throw new ApiError("Unable to create media", 500);
  return serializeMedia(row);
}

async function uploadThumbnail(request: Request, env: Env, projectId: number) {
  const project = await getProjectOrThrow(env, projectId);
  if (!env.MEDIA) throw new ApiError("R2 bucket is not configured", 500);
  const form = await request.formData();
  const file = getUploadFile(form);
  if (!file) throw new ApiError("File is required");

  const mime = file.type || "image/jpeg";
  if (!validateMediaMime("image", mime)) throw new ApiError("Thumbnail must be an image");
  if (file.size > 10 * 1024 * 1024) throw new ApiError("File is too large", 413);

  const key = `projects/${projectId}/thumbnail-${crypto.randomUUID()}-${safeFileName(file.name || "thumbnail.jpg")}`;
  await env.MEDIA.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: mime },
  });
  if (project.thumbnail_key) await env.MEDIA.delete(project.thumbnail_key);

  const url = mediaUrl(env, request, key);
  await env.DB.prepare(
    "UPDATE projects SET thumbnail_url = ?, thumbnail_key = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
  )
    .bind(url, key, projectId)
    .run();

  return getProjectWithMedia(env, projectId);
}

async function updateMedia(request: Request, env: Env, mediaId: number) {
  const existing = await env.DB.prepare("SELECT * FROM project_media WHERE id = ?")
    .bind(mediaId)
    .first<MediaRow>();
  if (!existing) throw new ApiError("Media not found", 404);
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");

  const updates: string[] = [];
  const values: unknown[] = [];
  if ("altText" in body) {
    updates.push("alt_text = ?");
    values.push(nullableString(body.altText));
  }
  if ("thumbnailUrl" in body) {
    updates.push("thumbnail_url = ?");
    values.push(nullableString(body.thumbnailUrl));
  }
  if (updates.length > 0) {
    values.push(mediaId);
    await env.DB.prepare(`UPDATE project_media SET ${updates.join(", ")} WHERE id = ?`)
      .bind(...values)
      .run();
  }

  const row = await env.DB.prepare("SELECT * FROM project_media WHERE id = ?")
    .bind(mediaId)
    .first<MediaRow>();
  if (!row) throw new ApiError("Media not found", 404);
  return serializeMedia(row);
}

async function deleteMedia(env: Env, mediaId: number) {
  const existing = await env.DB.prepare("SELECT * FROM project_media WHERE id = ?")
    .bind(mediaId)
    .first<MediaRow>();
  if (!existing) throw new ApiError("Media not found", 404);
  if (existing.r2_key && env.MEDIA) await env.MEDIA.delete(existing.r2_key);
  await env.DB.prepare("DELETE FROM project_media WHERE id = ?").bind(mediaId).run();
}

async function reorderMedia(request: Request, env: Env, projectId: number) {
  await getProjectOrThrow(env, projectId);
  const body = await readJson(request);
  if (!isRecord(body) || !Array.isArray(body.ids)) throw new ApiError("ids must be an array");
  const ids = body.ids.filter((value): value is number => typeof value === "number" && Number.isInteger(value));
  if (ids.length !== body.ids.length) throw new ApiError("ids must contain integers");

  const statements = ids.map((id, index) =>
    env.DB.prepare("UPDATE project_media SET sort_order = ? WHERE id = ? AND project_id = ?").bind(
      index + 1,
      id,
      projectId,
    ),
  );
  if (statements.length > 0) await env.DB.batch(statements);
}

type SortableTable = "experiences" | "skills" | "certificates";

async function nextSortOrder(env: Env, table: SortableTable) {
  const row = await env.DB.prepare(`SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM ${table}`).first<{
    next: number;
  }>();
  return Number(row?.next ?? 1);
}

function sortOrderValue(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? Math.trunc(value) : fallback;
}

async function listExperiences(env: Env) {
  const rows = await env.DB.prepare("SELECT * FROM experiences ORDER BY sort_order ASC, id ASC").all<ExperienceRow>();
  return rows.results.map(serializeExperience);
}

async function getExperienceOrThrow(env: Env, id: number) {
  const row = await env.DB.prepare("SELECT * FROM experiences WHERE id = ?").bind(id).first<ExperienceRow>();
  if (!row) throw new ApiError("Experience not found", 404);
  return row;
}

async function createExperience(request: Request, env: Env) {
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");
  const role = requiredString(body.role, "Role");
  const company = requiredString(body.company, "Company");
  const dateRange = typeof body.dateRange === "string" ? body.dateRange.trim() : "";
  const bulletPoints = JSON.stringify(parseBulletPoints(body.bulletPoints));
  const techTags = JSON.stringify(parseTechStack(body.techTags));
  const sortOrder = sortOrderValue(body.sortOrder, await nextSortOrder(env, "experiences"));
  const result = await env.DB.prepare(
    `INSERT INTO experiences (role, company, date_range, bullet_points, tech_tags, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)`,
  )
    .bind(role, company, dateRange, bulletPoints, techTags, sortOrder)
    .run();
  return serializeExperience(await getExperienceOrThrow(env, Number(result.meta.last_row_id)));
}

async function updateExperience(request: Request, env: Env, id: number) {
  await getExperienceOrThrow(env, id);
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");
  const updates: string[] = [];
  const values: unknown[] = [];
  const add = (column: string, value: unknown) => {
    updates.push(`${column} = ?`);
    values.push(value);
  };
  if ("role" in body) add("role", requiredString(body.role, "Role"));
  if ("company" in body) add("company", requiredString(body.company, "Company"));
  if ("dateRange" in body) add("date_range", typeof body.dateRange === "string" ? body.dateRange.trim() : "");
  if ("bulletPoints" in body) add("bullet_points", JSON.stringify(parseBulletPoints(body.bulletPoints)));
  if ("techTags" in body) add("tech_tags", JSON.stringify(parseTechStack(body.techTags)));
  if ("sortOrder" in body) add("sort_order", sortOrderValue(body.sortOrder, 0));
  if (updates.length > 0) {
    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);
    await env.DB.prepare(`UPDATE experiences SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  }
  return serializeExperience(await getExperienceOrThrow(env, id));
}

async function deleteExperience(env: Env, id: number) {
  await getExperienceOrThrow(env, id);
  await env.DB.prepare("DELETE FROM experiences WHERE id = ?").bind(id).run();
}

async function listSkills(env: Env) {
  const rows = await env.DB.prepare("SELECT * FROM skills ORDER BY sort_order ASC, id ASC").all<SkillRow>();
  return rows.results.map(serializeSkill);
}

async function getSkillOrThrow(env: Env, id: number) {
  const row = await env.DB.prepare("SELECT * FROM skills WHERE id = ?").bind(id).first<SkillRow>();
  if (!row) throw new ApiError("Skill not found", 404);
  return row;
}

async function createSkill(request: Request, env: Env) {
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");
  const category = requiredString(body.category, "Category");
  const name = requiredString(body.name, "Skill name");
  const icon = typeof body.icon === "string" ? body.icon.trim() : "";
  const sortOrder = sortOrderValue(body.sortOrder, await nextSortOrder(env, "skills"));
  const result = await env.DB.prepare(
    "INSERT INTO skills (category, name, icon, sort_order) VALUES (?, ?, ?, ?)",
  )
    .bind(category, name, icon, sortOrder)
    .run();
  return serializeSkill(await getSkillOrThrow(env, Number(result.meta.last_row_id)));
}

async function updateSkill(request: Request, env: Env, id: number) {
  await getSkillOrThrow(env, id);
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");
  const updates: string[] = [];
  const values: unknown[] = [];
  const add = (column: string, value: unknown) => {
    updates.push(`${column} = ?`);
    values.push(value);
  };
  if ("category" in body) add("category", requiredString(body.category, "Category"));
  if ("name" in body) add("name", requiredString(body.name, "Skill name"));
  if ("icon" in body) add("icon", typeof body.icon === "string" ? body.icon.trim() : "");
  if ("sortOrder" in body) add("sort_order", sortOrderValue(body.sortOrder, 0));
  if (updates.length > 0) {
    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);
    await env.DB.prepare(`UPDATE skills SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  }
  return serializeSkill(await getSkillOrThrow(env, id));
}

async function deleteSkill(env: Env, id: number) {
  await getSkillOrThrow(env, id);
  await env.DB.prepare("DELETE FROM skills WHERE id = ?").bind(id).run();
}

async function listCertificates(env: Env) {
  const rows = await env.DB.prepare("SELECT * FROM certificates ORDER BY sort_order ASC, id ASC").all<CertificateRow>();
  return rows.results.map(serializeCertificate);
}

async function getCertificateOrThrow(env: Env, id: number) {
  const row = await env.DB.prepare("SELECT * FROM certificates WHERE id = ?").bind(id).first<CertificateRow>();
  if (!row) throw new ApiError("Certificate not found", 404);
  return row;
}

async function createCertificate(request: Request, env: Env) {
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");
  const title = requiredString(body.title, "Title");
  const issuer = requiredString(body.issuer, "Issuer");
  const dateRange = typeof body.dateRange === "string" ? body.dateRange.trim() : "";
  const subtitle = typeof body.subtitle === "string" ? body.subtitle.trim() : "";
  const credentialUrl = nullableString(body.credentialUrl);
  const sortOrder = sortOrderValue(body.sortOrder, await nextSortOrder(env, "certificates"));
  const result = await env.DB.prepare(
    `INSERT INTO certificates (title, issuer, date_range, subtitle, credential_url, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)`,
  )
    .bind(title, issuer, dateRange, subtitle, credentialUrl, sortOrder)
    .run();
  return serializeCertificate(await getCertificateOrThrow(env, Number(result.meta.last_row_id)));
}

async function updateCertificate(request: Request, env: Env, id: number) {
  await getCertificateOrThrow(env, id);
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");
  const updates: string[] = [];
  const values: unknown[] = [];
  const add = (column: string, value: unknown) => {
    updates.push(`${column} = ?`);
    values.push(value);
  };
  if ("title" in body) add("title", requiredString(body.title, "Title"));
  if ("issuer" in body) add("issuer", requiredString(body.issuer, "Issuer"));
  if ("dateRange" in body) add("date_range", typeof body.dateRange === "string" ? body.dateRange.trim() : "");
  if ("subtitle" in body) add("subtitle", typeof body.subtitle === "string" ? body.subtitle.trim() : "");
  if ("credentialUrl" in body) add("credential_url", nullableString(body.credentialUrl));
  if ("sortOrder" in body) add("sort_order", sortOrderValue(body.sortOrder, 0));
  if (updates.length > 0) {
    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);
    await env.DB.prepare(`UPDATE certificates SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  }
  return serializeCertificate(await getCertificateOrThrow(env, id));
}

async function deleteCertificate(env: Env, id: number) {
  await getCertificateOrThrow(env, id);
  await env.DB.prepare("DELETE FROM certificates WHERE id = ?").bind(id).run();
}

async function getProfileRow(env: Env) {
  let row = await env.DB.prepare("SELECT * FROM profile_settings WHERE id = 1").first<ProfileRow>();
  if (!row) {
    await env.DB.prepare(
      `INSERT INTO profile_settings (id, headline, lead, gpa, email, github_url, linkedin_url)
       VALUES (1, '', '', '', '', NULL, NULL)`,
    ).run();
    row = await env.DB.prepare("SELECT * FROM profile_settings WHERE id = 1").first<ProfileRow>();
  }
  if (!row) throw new ApiError("Profile not found", 404);
  return row;
}

async function updateProfile(request: Request, env: Env) {
  await getProfileRow(env);
  const body = await readJson(request);
  if (!isRecord(body)) throw new ApiError("Invalid JSON body");
  const updates: string[] = [];
  const values: unknown[] = [];
  const add = (column: string, value: unknown) => {
    updates.push(`${column} = ?`);
    values.push(value);
  };
  if ("headline" in body) add("headline", requiredString(body.headline, "Headline"));
  if ("lead" in body) add("lead", requiredString(body.lead, "Lead"));
  if ("gpa" in body) add("gpa", typeof body.gpa === "string" ? body.gpa.trim() : "");
  if ("email" in body) add("email", requiredString(body.email, "Email"));
  if ("githubUrl" in body) add("github_url", nullableString(body.githubUrl));
  if ("linkedinUrl" in body) add("linkedin_url", nullableString(body.linkedinUrl));
  if (updates.length > 0) {
    updates.push("updated_at = CURRENT_TIMESTAMP");
    await env.DB.prepare(`UPDATE profile_settings SET ${updates.join(", ")} WHERE id = 1`).bind(...values).run();
  }
  return serializeProfile(await getProfileRow(env));
}

async function uploadProfileCv(request: Request, env: Env) {
  const profile = await getProfileRow(env);
  if (!env.MEDIA) throw new ApiError("R2 bucket is not configured", 500);
  const form = await request.formData();
  const file = getUploadFile(form);
  if (!file) throw new ApiError("File is required");
  const mime = file.type || "application/pdf";
  const isPdf = mime === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) throw new ApiError("CV must be a PDF file");
  if (file.size > 10 * 1024 * 1024) throw new ApiError("File is too large", 413);

  const key = `profile/cv/${crypto.randomUUID()}-${safeFileName(file.name || "CV.pdf")}`;
  await env.MEDIA.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: "application/pdf" },
  });
  if (profile.cv_key) await env.MEDIA.delete(profile.cv_key);
  await env.DB.prepare(
    "UPDATE profile_settings SET cv_url = ?, cv_key = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
  )
    .bind(mediaUrl(env, request, key), key)
    .run();
  return serializeProfile(await getProfileRow(env));
}

async function deleteProfileCv(env: Env) {
  const profile = await getProfileRow(env);
  if (profile.cv_key && env.MEDIA) await env.MEDIA.delete(profile.cv_key);
  await env.DB.prepare(
    "UPDATE profile_settings SET cv_url = NULL, cv_key = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
  ).run();
  return serializeProfile(await getProfileRow(env));
}

async function uploadProfileAvatar(request: Request, env: Env) {
  const profile = await getProfileRow(env);
  if (!env.MEDIA) throw new ApiError("R2 bucket is not configured", 500);
  const form = await request.formData();
  const file = getUploadFile(form);
  if (!file) throw new ApiError("File is required");
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  const mime = file.type || "image/webp";
  if (!allowed.includes(mime)) throw new ApiError("Profile photo must be a JPG, PNG, or WebP image");
  if (file.size > 10 * 1024 * 1024) throw new ApiError("File is too large", 413);

  const key = `profile/avatar/${crypto.randomUUID()}-${safeFileName(file.name || "avatar.webp")}`;
  await env.MEDIA.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: mime },
  });
  if (profile.avatar_key) await env.MEDIA.delete(profile.avatar_key);
  await env.DB.prepare(
    "UPDATE profile_settings SET avatar_url = ?, avatar_key = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
  )
    .bind(mediaUrl(env, request, key), key)
    .run();
  return serializeProfile(await getProfileRow(env));
}

async function deleteProfileAvatar(env: Env) {
  const profile = await getProfileRow(env);
  if (profile.avatar_key && env.MEDIA) await env.MEDIA.delete(profile.avatar_key);
  await env.DB.prepare(
    "UPDATE profile_settings SET avatar_url = NULL, avatar_key = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = 1",
  ).run();
  return serializeProfile(await getProfileRow(env));
}

async function handleRequest(request: Request, env: Env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (path.startsWith("/media/") && method === "GET") {
    if (!env.MEDIA) return errorResponse("R2 bucket is not configured", 500);
    const key = decodeURIComponent(path.slice("/media/".length));
    if (!key || key.includes("..")) return errorResponse("Invalid media key", 400);
    const object = await env.MEDIA.get(key);
    if (!object) return errorResponse("Media not found", 404);
    const headers = new Headers();
    headers.set("Content-Type", object.httpMetadata?.contentType ?? "application/octet-stream");
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
    if (object.etag) headers.set("ETag", object.etag);
    return new Response(object.body, { headers });
  }

  if (path === "/api/projects" && method === "GET") {
    const rows = await env.DB.prepare(
      `SELECT p.*,
        (SELECT COUNT(*) FROM project_media m WHERE m.project_id = p.id) AS media_count,
        (SELECT COUNT(*) FROM project_media m WHERE m.project_id = p.id AND m.type = 'image') AS image_count,
        (SELECT COUNT(*) FROM project_media m WHERE m.project_id = p.id AND m.type = 'video') AS video_count
      FROM projects p
      WHERE p.published = 1
      ORDER BY p.featured DESC, p.sort_order ASC, p.created_at DESC`,
    ).all<ProjectRow>();
    return json({ projects: rows.results.map(serializeProject) });
  }

  const publicProjectMatch = path.match(/^\/api\/projects\/([^/]+)$/);
  if (publicProjectMatch && method === "GET") {
    const slug = decodeURIComponent(publicProjectMatch[1]);
    const project = await env.DB.prepare("SELECT * FROM projects WHERE slug = ? AND published = 1")
      .bind(slug)
      .first<ProjectRow>();
    if (!project) return errorResponse("Project not found", 404);
    const media = await env.DB.prepare(
      "SELECT * FROM project_media WHERE project_id = ? ORDER BY sort_order ASC, id ASC",
    )
      .bind(project.id)
      .all<MediaRow>();
    return json({
      project: { ...serializeProject(project), media: media.results.map(serializeMedia) },
    });
  }

  if (path === "/api/experiences" && method === "GET") {
    return json({ experiences: await listExperiences(env) });
  }

  if (path === "/api/skills" && method === "GET") {
    return json({ skills: await listSkills(env) });
  }

  if (path === "/api/certificates" && method === "GET") {
    return json({ certificates: await listCertificates(env) });
  }

  if (path === "/api/profile" && method === "GET") {
    return json({ profile: serializeProfile(await getProfileRow(env)) });
  }

  if (path === "/api/admin/login" && method === "POST") {
    if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
      return errorResponse("Admin authentication is not configured", 503);
    }
    const body = await readJson(request);
    if (!isRecord(body) || typeof body.email !== "string" || typeof body.password !== "string") {
      return errorResponse("Email and password are required", 400);
    }
    const email = body.email.trim().toLowerCase();
    const expectedEmail = env.ADMIN_EMAIL.trim().toLowerCase();
    const emailMatches = await constantTimeEqual(email, expectedEmail);
    const passwordMatches = await constantTimeEqual(body.password, env.ADMIN_PASSWORD);
    if (!emailMatches || !passwordMatches) return errorResponse("Invalid email or password", 401);

    const token = await createSessionToken(expectedEmail, env.SESSION_SECRET);
    const secure = url.protocol === "https:" || request.headers.get("X-Forwarded-Proto") === "https";
    return json(
      { user: { email: expectedEmail } },
      200,
      {
        "Set-Cookie": `portfolio_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${
          secure ? "; Secure" : ""
        }`,
      },
    );
  }

  if (path === "/api/admin/logout" && method === "POST") {
    return json({ ok: true }, 200, {
      "Set-Cookie": "portfolio_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
    });
  }

  if (path.startsWith("/api/admin/") || path === "/api/admin") {
    const adminEmail = await currentAdmin(request, env);
    if (!adminEmail) return errorResponse("Unauthorized", 401);

    if (path === "/api/admin/me" && method === "GET") {
      return json({ user: { email: adminEmail } });
    }

    if (path === "/api/admin/experiences") {
      if (method === "GET") return json({ experiences: await listExperiences(env) });
      if (method === "POST") return json({ experience: await createExperience(request, env) }, 201);
    }

    const adminExperienceMatch = path.match(/^\/api\/admin\/experiences\/(\d+)$/);
    if (adminExperienceMatch) {
      const id = Number(adminExperienceMatch[1]);
      if (method === "PATCH" || method === "PUT") {
        return json({ experience: await updateExperience(request, env, id) });
      }
      if (method === "DELETE") {
        await deleteExperience(env, id);
        return json({ ok: true });
      }
    }

    if (path === "/api/admin/skills") {
      if (method === "GET") return json({ skills: await listSkills(env) });
      if (method === "POST") return json({ skill: await createSkill(request, env) }, 201);
    }

    const adminSkillMatch = path.match(/^\/api\/admin\/skills\/(\d+)$/);
    if (adminSkillMatch) {
      const id = Number(adminSkillMatch[1]);
      if (method === "PATCH" || method === "PUT") {
        return json({ skill: await updateSkill(request, env, id) });
      }
      if (method === "DELETE") {
        await deleteSkill(env, id);
        return json({ ok: true });
      }
    }

    if (path === "/api/admin/certificates") {
      if (method === "GET") return json({ certificates: await listCertificates(env) });
      if (method === "POST") return json({ certificate: await createCertificate(request, env) }, 201);
    }

    const adminCertificateMatch = path.match(/^\/api\/admin\/certificates\/(\d+)$/);
    if (adminCertificateMatch) {
      const id = Number(adminCertificateMatch[1]);
      if (method === "PATCH" || method === "PUT") {
        return json({ certificate: await updateCertificate(request, env, id) });
      }
      if (method === "DELETE") {
        await deleteCertificate(env, id);
        return json({ ok: true });
      }
    }

    if (path === "/api/admin/profile") {
      if (method === "GET") return json({ profile: serializeProfile(await getProfileRow(env)) });
      if (method === "PATCH" || method === "PUT") {
        return json({ profile: await updateProfile(request, env) });
      }
    }

    if (path === "/api/admin/profile/cv") {
      if (method === "POST") return json({ profile: await uploadProfileCv(request, env) });
      if (method === "DELETE") return json({ profile: await deleteProfileCv(env) });
    }

    if (path === "/api/admin/profile/avatar") {
      if (method === "POST") return json({ profile: await uploadProfileAvatar(request, env) });
      if (method === "DELETE") return json({ profile: await deleteProfileAvatar(env) });
    }

    if (path === "/api/admin/projects" && method === "GET") {
      return json({ projects: await listAdminProjects(env) });
    }

    if (path === "/api/admin/projects" && method === "POST") {
      return json({ project: await createProject(request, env) }, 201);
    }

    const adminProjectMatch = path.match(/^\/api\/admin\/projects\/(\d+)$/);
    if (adminProjectMatch) {
      const id = Number(adminProjectMatch[1]);
      if (method === "GET") return json({ project: await getProjectWithMedia(env, id) });
      if (method === "PATCH" || method === "PUT") return json({ project: await updateProject(request, env, id) });
      if (method === "DELETE") {
        await deleteProject(env, id);
        return json({ ok: true });
      }
    }

    const adminMediaMatch = path.match(/^\/api\/admin\/projects\/(\d+)\/media$/);
    if (adminMediaMatch && method === "POST") {
      return json({ media: await uploadProjectMedia(request, env, Number(adminMediaMatch[1])) }, 201);
    }

    const adminMediaReorderMatch = path.match(/^\/api\/admin\/projects\/(\d+)\/media\/reorder$/);
    if (adminMediaReorderMatch && method === "PUT") {
      await reorderMedia(request, env, Number(adminMediaReorderMatch[1]));
      return json({ ok: true });
    }

    const adminThumbnailMatch = path.match(/^\/api\/admin\/projects\/(\d+)\/thumbnail$/);
    if (adminThumbnailMatch && method === "POST") {
      return json({ project: await uploadThumbnail(request, env, Number(adminThumbnailMatch[1])) });
    }

    const adminMediaIdMatch = path.match(/^\/api\/admin\/media\/(\d+)$/);
    if (adminMediaIdMatch) {
      const mediaId = Number(adminMediaIdMatch[1]);
      if (method === "PATCH" || method === "PUT") {
        return json({ media: await updateMedia(request, env, mediaId) });
      }
      if (method === "DELETE") {
        await deleteMedia(env, mediaId);
        return json({ ok: true });
      }
    }
  }

  return errorResponse("Not found", 404);
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    let response: Response;
    try {
      response = await handleRequest(request, env);
    } catch (error) {
      if (error instanceof ApiError) {
        response = errorResponse(error.message, error.status);
      } else {
        const message = error instanceof Error ? error.message : "Internal server error";
        response = errorResponse(message, 500);
      }
    }

    return withCors(response, request, env);
  },
};
