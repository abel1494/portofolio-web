PRAGMA foreign_keys = ON;

CREATE TABLE experiences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  date_range TEXT NOT NULL DEFAULT '',
  bullet_points TEXT NOT NULL DEFAULT '[]',
  tech_tags TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  issuer TEXT NOT NULL,
  date_range TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  credential_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE profile_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  headline TEXT NOT NULL,
  lead TEXT NOT NULL,
  gpa TEXT NOT NULL DEFAULT '',
  cv_url TEXT,
  cv_key TEXT,
  email TEXT NOT NULL,
  github_url TEXT,
  linkedin_url TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_experiences_sort ON experiences (sort_order, id);
CREATE INDEX idx_skills_sort ON skills (sort_order, id);
CREATE INDEX idx_certificates_sort ON certificates (sort_order, id);

INSERT INTO experiences (role, company, date_range, bullet_points, tech_tags, sort_order) VALUES
(
  'IT Developer - Backend Developer',
  'Anteraja (PT Tri Adi Bersama)',
  'Juli – November 2026',
  '["Zone Area data flow automation across billing modules (Job Order, Billing Staging, Sales Invoice) using Frappe Framework & Python.","Dynamic master Customer configuration & backend QR Code validation API for mobile drivers.","Multi-parameter dynamic filters for Finance staging transactions.","RFM module handling, get_meta() safe-check validations, and Git CI/CD releases (Flake8 PEP8)."]',
  '["Frappe Framework","Python","MariaDB / PostgreSQL","REST APIs","Git CI/CD","Flake8 PEP8"]',
  1
);

INSERT INTO skills (category, name, icon, sort_order) VALUES
('Core & Frameworks', 'Python', 'terminal', 1),
('Core & Frameworks', 'Frappe Framework', 'layers', 2),
('Core & Frameworks', 'FastAPI', 'bolt', 3),
('Core & Frameworks', 'Streamlit', 'dashboard', 4),
('Backend & Databases', 'RESTful API', 'api', 5),
('Backend & Databases', 'PostgreSQL', 'database', 6),
('Backend & Databases', 'Vector DB (pgvector / ChromaDB)', 'hub', 7),
('Backend & Databases', 'SQL', 'table', 8),
('Backend & Databases', 'DBeaver', 'storage', 9),
('AI & Data', 'LangChain', 'link', 10),
('AI & Data', 'LLM Integration', 'smart_toy', 11),
('AI & Data', 'RAG Architecture', 'account_tree', 12),
('AI & Data', 'NLP', 'chat', 13),
('AI & Data', 'Scikit-learn', 'psychology', 14),
('DevOps & Tools', 'Docker', 'deployed_code', 15),
('DevOps & Tools', 'Git & GitHub', 'branch', 16),
('DevOps & Tools', 'Linux', 'computer', 17),
('DevOps & Tools', 'CI/CD', 'sync', 18),
('DevOps & Tools', 'Hugging Face Deployment', 'cloud_upload', 19);

INSERT INTO certificates (title, issuer, date_range, subtitle, credential_url, sort_order) VALUES
('S1 Informatika', 'Universitas Gunadarma', '', 'Fakultas Teknologi Industri • GDSC Core Member', NULL, 1),
('Belajar Fundamental Aplikasi Back-End', 'Dicoding Indonesia', '', '', 'https://www.linkedin.com/in/alsyabella', 2),
('Belajar Machine Learning untuk Pemula', 'Dicoding Indonesia', '', '', 'https://www.linkedin.com/in/alsyabella', 3),
('Belajar Pengembangan Machine Learning', 'Dicoding Indonesia', '', '', 'https://www.linkedin.com/in/alsyabella', 4),
('Machine Learning Terapan (Applied ML)', 'Dicoding Indonesia', '', '', 'https://www.linkedin.com/in/alsyabella', 5),
('Memulai Pemrograman dengan Python', 'Dicoding Indonesia', '', '', 'https://www.linkedin.com/in/alsyabella', 6),
('Belajar Dasar Structured Query Language', 'Dicoding Indonesia', '', '', 'https://www.linkedin.com/in/alsyabella', 7),
('AI Engineering & LLM Integration', 'Intelligo ID', '', '', 'https://www.linkedin.com/in/alsyabella', 8),
('Data Science & Applied NLP Systems', 'Intelligo ID', '', '', 'https://www.linkedin.com/in/alsyabella', 9),
('Architecting on Cloud & DevOps Basics', 'Dicoding Indonesia', '', '', 'https://www.linkedin.com/in/alsyabella', 10);

INSERT INTO profile_settings (id, headline, lead, gpa, cv_url, cv_key, email, github_url, linkedin_url) VALUES
(
  1,
  'Architecting Scalable Backend & Applied AI Systems',
  'Gunadarma CS graduate (3.93 GPA) bridging enterprise-grade backend reliability with autonomous LLM agents, production RAG pipelines, and high-performance vector databases.',
  '3.93',
  NULL,
  NULL,
  'alsyaabellaaa@gmail.com',
  'https://github.com/abel1494',
  'https://linkedin.com/in/alsyabella'
);
