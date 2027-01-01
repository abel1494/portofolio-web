import type {
  Certificate,
  Experience,
  PortfolioProject,
  ProfileSettings,
  Skill,
} from "@/lib/portfolio-types";

const caelumVideoPoster =
  "https://lh3.googleusercontent.com/aida/ALJJyrCU-dSeooDA0IVraah0sTAxkF8Fa8h-Ap2A9tfL0vKiKvKqGBWiEytGfEOymBAom2AZ4pkJ05JS9zCSQ4Hh-NoMRVW9wdOGxt-_Xf68CLJC_AXu578wm4Ct2pYFwq-8VsORp26Klcn1PUvw6ydB92vLIxj4J8RgS8z1oNzZVIwkmvfSTGU5-OXE4J7OxiFt-QcVsBs9117c-1_28RixX9cBtvvAVjKzIK_LNjuRqo9xDSHeLSl-_1GPorw";
const caelumDashboard =
  "https://lh3.googleusercontent.com/aida/ALJJyrC1U2RD7p6nUnA8XyI6GylcWaZ57P0-MxKstpsLufoZD--a3DBPsUToWevucqgWZcko8dRs8H03FepgidWMCYtQEZj6iSk4P8DMZAbW1OHrG2HkD4Cj8MDSELu7SiBW0ZdA349dM_oM06EtS3s5nQd5R79tQSJ4ps8OPIYjz_OqPLYp2sFWbGS2G6lR2gABByxpyIQBJGzPreuGGtedxyxN3bUt9ARUJLEwzePjJuQaJxsPmhkLA6FD0CsNyKhW";
const caelumGuestPwa =
  "https://lh3.googleusercontent.com/aida/ALJJyrC7EWl34mgvOzeHw7IEFQSX6d8t_46jugBLPcfYU95ju0S8Py92U4teDnF5gndN58uloGyiD2By3NZ_HQfCYQ5xReIJubEjN_Xcv9MMAT9uZT2HBP2rcBV9I5hZdwQbjU06ahooHm_HWNh7DJ0coGR5KtoQ06GCg6FvTGuVIyBHi8_ESZBGBUP6hu0Kfy2U-Ze8yzVQgWj7N5GZvyjVg4gC-_TLknZ3E_kmwiZnMfvbhO8qPt8n7_1psZU";
const caelumStaffApp =
  "https://lh3.googleusercontent.com/aida/ALJJyrDvd51GIud1vADpTTp88NrdegpPABbkraI7YMhrT0lkEsZ_UcaVRN6513kPW2ObYDPIrccYEk46iIsf2TM4GMCzec2SFJmvNDik6DuTDRHDHuKyaM5GMQVoRN4cl8oZNOWO2JJZdnxyvIwgy4BMFRS5UqITiPFAIIL62q3PE3NNizpxIaa1QJLVi6tLGSLnZuUHmNnTpie1wL0ZjPSQUWp05Tm4H6cJV9GXzf6ccfjPvbrwTX7GAFiHtL7hMeVO";
const caelumArchitecture =
  "https://lh3.googleusercontent.com/aida/ALJJyrD6hBt3fK-38bm5f1FnLDWP9p-qBveARQXc8TBzYwsu_NCejO0KKTFrNTi1tGUGuzhfproW3G9FGITBlzNpmt2owznot5IWyqys8RKnsmfZMUU5EJAULSFoxOABMJ4CMTPl6h7OudthPc2xUljjvqy8F8CWjR7cu4Qydg639oxDOqnANZ1m997FYOzk5ZhvBrk-T8l4Xj_x8vnXTBnt435eknOo7dcL0vrmvv1rheSHBcFSmbn26bHbM6P3snU";
const novelThumbnail =
  "https://lh3.googleusercontent.com/aida/ALJJyrDc5oO2GCdlScha3gX7JIDWUizse-nKXtzmEcNrgFxkG9ptefBgdd9Q1d-JvGI_JrX9dMXX2wULJsr5PEO2nKHCe1lKCLY4GhASEtcSvXz9Xk-x-5go0bfjtBAvoxkTRB8Uljo5gxkxVk6Gy4d-rhcTd_iJXN_S_UaomcWIupAH0Lu_fr5kBl-fnsFJhGu589z3bktQf5kMXqBgVk6V5EFg9Vyom58h35XertET-gmIVkUGPaHw-LFO9EExRRhjJeQDFQ";
const academicThumbnail =
  "https://lh3.googleusercontent.com/aida/ALJJyrCrtobzgZrQDCzzH9EUZdx1WwJ2J7JlaKGQZtUJK3fSvtZ7Llrv8ABsSG532tk4GxBskggzyoh7hoiMDRF6Qtq-Lz_mOHuxqhaO2cwmnCeUMqgGIzc5QB-8PUrWp68QmM4Zk8AWw8wmx7VJ39dxn4JKBHFyequ3PaBkpHmDeTzn8f8gVgybgWlhWgetZBhQgEy2kgjhkb3-FuCk42m28D9L8deEDzAH1MSNSe4hPr-PPAdV-05qj4vNk1WNTDretQ";

export const fallbackProjects: PortfolioProject[] = [
  {
    id: 1,
    title: "Caelum Urban Stay",
    slug: "caelum-urban-stay",
    shortDescription:
      "Full-stack hotel management system with real-time KDS, Guest PWA, and Flutter Staff App.",
    fullDescription: `Unified fragmented hotel operations across front desk, kitchen, and housekeeping using an event-driven Go backend with PostgreSQL, Redis, RabbitMQ, and WebSockets for sub-second state synchronization.

Key Features Built:
• Real-time Kitchen Display System (KDS) with live ticket prioritization
• Next.js Guest PWA for QR room-service ordering and digital check-in
• Flutter Staff App for housekeeping dispatch and room readiness sync`,
    techStack: ["Go", "PostgreSQL", "Redis", "RabbitMQ", "WebSockets", "Next.js", "Flutter", "Docker"],
    liveUrl: "https://caelum-stay.alsyabella.dev",
    repoUrl: "https://github.com/abel1494/caelum-urban-stay",
    thumbnailUrl: caelumVideoPoster,
    featured: true,
    published: true,
    sortOrder: 1,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
    media: [
      {
        id: 1,
        projectId: 1,
        type: "video",
        url: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        thumbnailUrl: caelumVideoPoster,
        altText: "Caelum Urban Stay real-time Kitchen Display System walkthrough video",
        sortOrder: 1,
      },
      {
        id: 2,
        projectId: 1,
        type: "image",
        url: caelumDashboard,
        thumbnailUrl: null,
        altText: "Caelum Urban Stay operations dashboard",
        sortOrder: 2,
      },
      {
        id: 3,
        projectId: 1,
        type: "image",
        url: caelumGuestPwa,
        thumbnailUrl: null,
        altText: "Caelum Urban Stay guest PWA",
        sortOrder: 3,
      },
      {
        id: 4,
        projectId: 1,
        type: "image",
        url: caelumStaffApp,
        thumbnailUrl: null,
        altText: "Caelum Urban Stay Flutter staff app",
        sortOrder: 4,
      },
      {
        id: 5,
        projectId: 1,
        type: "image",
        url: caelumArchitecture,
        thumbnailUrl: null,
        altText: "Event-driven architecture connecting Go, PostgreSQL, Redis, and RabbitMQ",
        sortOrder: 5,
      },
    ],
  },
  {
    id: 2,
    title: "Novel Chemicals Discovery Agent",
    slug: "novel-chemicals-discovery-agent",
    shortDescription: "Autonomous molecular discovery powered by Gemini API, LangChain, and RDKit.",
    fullDescription: `An autonomous research agent that proposes, validates, and ranks novel chemical candidates. The pipeline combines language-model planning with cheminformatics scoring and property prediction.

Key Features Built:
• Multi-step molecule generation and refinement workflow
• RDKit-based property and validity checks
• Structured experiment reports for research teams`,
    techStack: ["Python", "Gemini API", "LangChain", "RDKit", "FastAPI"],
    liveUrl: "https://github.com/abel1494",
    repoUrl: "https://github.com/abel1494",
    thumbnailUrl: novelThumbnail,
    featured: true,
    published: true,
    sortOrder: 2,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
    media: [
      {
        id: 6,
        projectId: 2,
        type: "image",
        url: novelThumbnail,
        thumbnailUrl: null,
        altText: "Novel Chemicals Discovery Agent interface",
        sortOrder: 1,
      },
    ],
  },
  {
    id: 3,
    title: "Academic Knowledge Assistant (RAG)",
    slug: "academic-knowledge-assistant",
    shortDescription: "Vector database retrieval and context synthesis engine built for thesis research.",
    fullDescription: `A retrieval-augmented assistant that ingests academic papers, builds a searchable vector index, and synthesizes grounded answers with source references.

Key Features Built:
• Document ingestion and semantic chunking pipeline
• Hybrid vector and keyword retrieval
• Citation-aware answer synthesis for research workflows`,
    techStack: ["Python", "RAG", "pgvector", "ChromaDB", "FastAPI", "LLM"],
    liveUrl: "https://github.com/abel1494",
    repoUrl: "https://github.com/abel1494",
    thumbnailUrl: academicThumbnail,
    featured: true,
    published: true,
    sortOrder: 3,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
    media: [
      {
        id: 7,
        projectId: 3,
        type: "image",
        url: academicThumbnail,
        thumbnailUrl: null,
        altText: "Academic Knowledge Assistant retrieval interface",
        sortOrder: 1,
      },
    ],
  },
];

export const fallbackExperiences: Experience[] = [
  {
    id: 1,
    role: "IT Developer - Backend Developer",
    company: "Anteraja (PT Tri Adi Bersama)",
    dateRange: "Juli – November 2026",
    bulletPoints: [
      "Zone Area data flow automation across billing modules (Job Order, Billing Staging, Sales Invoice) using Frappe Framework & Python.",
      "Dynamic master Customer configuration & backend QR Code validation API for mobile drivers.",
      "Multi-parameter dynamic filters for Finance staging transactions.",
      "RFM module handling, get_meta() safe-check validations, and Git CI/CD releases (Flake8 PEP8).",
    ],
    techTags: ["Frappe Framework", "Python", "MariaDB / PostgreSQL", "REST APIs", "Git CI/CD", "Flake8 PEP8"],
    sortOrder: 1,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  },
];

export const fallbackSkills: Skill[] = [
  { id: 1, category: "Core & Frameworks", name: "Python", icon: "terminal", sortOrder: 1, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 2, category: "Core & Frameworks", name: "Frappe Framework", icon: "layers", sortOrder: 2, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 3, category: "Core & Frameworks", name: "FastAPI", icon: "bolt", sortOrder: 3, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 4, category: "Core & Frameworks", name: "Streamlit", icon: "dashboard", sortOrder: 4, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 5, category: "Backend & Databases", name: "RESTful API", icon: "api", sortOrder: 5, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 6, category: "Backend & Databases", name: "PostgreSQL", icon: "database", sortOrder: 6, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 7, category: "Backend & Databases", name: "Vector DB (pgvector / ChromaDB)", icon: "hub", sortOrder: 7, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 8, category: "Backend & Databases", name: "SQL", icon: "table", sortOrder: 8, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 9, category: "Backend & Databases", name: "DBeaver", icon: "storage", sortOrder: 9, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 10, category: "AI & Data", name: "LangChain", icon: "link", sortOrder: 10, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 11, category: "AI & Data", name: "LLM Integration", icon: "smart_toy", sortOrder: 11, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 12, category: "AI & Data", name: "RAG Architecture", icon: "account_tree", sortOrder: 12, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 13, category: "AI & Data", name: "NLP", icon: "chat", sortOrder: 13, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 14, category: "AI & Data", name: "Scikit-learn", icon: "psychology", sortOrder: 14, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 15, category: "DevOps & Tools", name: "Docker", icon: "deployed_code", sortOrder: 15, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 16, category: "DevOps & Tools", name: "Git & GitHub", icon: "branch", sortOrder: 16, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 17, category: "DevOps & Tools", name: "Linux", icon: "computer", sortOrder: 17, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 18, category: "DevOps & Tools", name: "CI/CD", icon: "sync", sortOrder: 18, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  { id: 19, category: "DevOps & Tools", name: "Hugging Face Deployment", icon: "cloud_upload", sortOrder: 19, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
];

export const fallbackCertificates: Certificate[] = [
  { id: 1, title: "S1 Informatika", issuer: "Universitas Gunadarma", dateRange: "", subtitle: "Fakultas Teknologi Industri • GDSC Core Member", credentialUrl: null, sortOrder: 1, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
  ...["Belajar Fundamental Aplikasi Back-End", "Belajar Machine Learning untuk Pemula", "Belajar Pengembangan Machine Learning", "Machine Learning Terapan (Applied ML)", "Memulai Pemrograman dengan Python", "Belajar Dasar Structured Query Language"].map((title, index): Certificate => ({
    id: index + 2,
    title,
    issuer: "Dicoding Indonesia",
    dateRange: "",
    subtitle: "",
    credentialUrl: "https://www.linkedin.com/in/alsyabella",
    sortOrder: index + 2,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  })),
  ...["AI Engineering & LLM Integration", "Data Science & Applied NLP Systems"].map((title, index): Certificate => ({
    id: index + 8,
    title,
    issuer: "Intelligo ID",
    dateRange: "",
    subtitle: "",
    credentialUrl: "https://www.linkedin.com/in/alsyabella",
    sortOrder: index + 8,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  })),
  { id: 10, title: "Architecting on Cloud & DevOps Basics", issuer: "Dicoding Indonesia", dateRange: "", subtitle: "", credentialUrl: "https://www.linkedin.com/in/alsyabella", sortOrder: 10, createdAt: "2026-01-01", updatedAt: "2026-01-01" },
];

export const fallbackProfile: ProfileSettings = {
  id: 1,
  headline: "Architecting Scalable Backend & Applied AI Systems",
  lead: "Gunadarma CS graduate (3.93 GPA) bridging enterprise-grade backend reliability with autonomous LLM agents, production RAG pipelines, and high-performance vector databases.",
  gpa: "3.93",
  cvUrl: null,
  avatarUrl: null,
  email: "alsyaabellaaa@gmail.com",
  githubUrl: "https://github.com/abel1494",
  linkedinUrl: "https://linkedin.com/in/alsyabella",
  updatedAt: "2026-01-01",
};
