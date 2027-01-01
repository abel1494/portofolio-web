import type {
  Certificate,
  Experience,
  PortfolioProject,
  ProfileSettings,
  Skill,
} from "@/lib/portfolio-types";
import {
  fallbackCertificates,
  fallbackExperiences,
  fallbackProfile,
  fallbackProjects,
  fallbackSkills,
} from "@/lib/portfolio-seed";

const API_BASE = (process.env.PORTFOLIO_API_URL ?? "http://127.0.0.1:8787").replace(/\/+$/, "");

async function fetchApi<T>(path: string) {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return { data: null, reachable: true, status: response.status };
    return { data: (await response.json()) as T, reachable: true, status: response.status };
  } catch {
    return { data: null, reachable: false, status: 0 };
  }
}

export async function getPublishedProjects() {
  const result = await fetchApi<{ projects: PortfolioProject[] }>("/api/projects");
  if (result.data) return result.data.projects;
  if (!result.reachable) return fallbackProjects;
  return [];
}

export async function getProjectBySlug(slug: string) {
  const result = await fetchApi<{ project: PortfolioProject }>(
    `/api/projects/${encodeURIComponent(slug)}`,
  );
  if (result.data) return result.data.project;
  if (!result.reachable) {
    const fallback = fallbackProjects.find((project) => project.slug === slug);
    return fallback ?? null;
  }
  return null;
}

export async function getPublishedProjectSlugs() {
  const projects = await getPublishedProjects();
  return projects.map((project) => project.slug);
}

export function projectMediaUrl(url: string | null | undefined) {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/")) return url;
  return `${API_BASE}/${url.replace(/^\/+/, "")}`;
}


export async function getExperiences() {
  const result = await fetchApi<{ experiences: Experience[] }>("/api/experiences");
  if (result.data) return result.data.experiences;
  if (!result.reachable) return fallbackExperiences;
  return [];
}

export async function getSkills() {
  const result = await fetchApi<{ skills: Skill[] }>("/api/skills");
  if (result.data) return result.data.skills;
  if (!result.reachable) return fallbackSkills;
  return [];
}

export async function getCertificates() {
  const result = await fetchApi<{ certificates: Certificate[] }>("/api/certificates");
  if (result.data) return result.data.certificates;
  if (!result.reachable) return fallbackCertificates;
  return [];
}

export async function getProfileSettings() {
  const result = await fetchApi<{ profile: ProfileSettings }>("/api/profile");
  if (result.data) return result.data.profile;
  if (!result.reachable) return fallbackProfile;
  return fallbackProfile;
}
