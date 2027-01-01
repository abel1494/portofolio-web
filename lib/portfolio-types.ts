export interface ProjectMedia {
  id: number;
  projectId: number;
  type: "image" | "video";
  url: string;
  thumbnailUrl: string | null;
  altText: string | null;
  sortOrder: number;
}

export interface PortfolioProject {
  id: number;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  techStack: string[];
  liveUrl: string | null;
  repoUrl: string | null;
  thumbnailUrl: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  mediaCount?: number;
  imageCount?: number;
  videoCount?: number;
  media?: ProjectMedia[];
}

export interface Experience {
  id: number;
  role: string;
  company: string;
  dateRange: string;
  bulletPoints: string[];
  techTags: string[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Skill {
  id: number;
  category: string;
  name: string;
  icon: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Certificate {
  id: number;
  title: string;
  issuer: string;
  dateRange: string;
  subtitle: string;
  credentialUrl: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileSettings {
  id: number;
  headline: string;
  lead: string;
  gpa: string;
  cvUrl: string | null;
  avatarUrl: string | null;
  email: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
  updatedAt: string;
}
