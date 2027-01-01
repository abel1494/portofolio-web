PRAGMA foreign_keys = ON;

CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL DEFAULT '',
  tech_stack TEXT NOT NULL DEFAULT '[]',
  live_url TEXT,
  repo_url TEXT,
  thumbnail_url TEXT,
  thumbnail_key TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE project_media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('image', 'video')),
  url TEXT NOT NULL,
  r2_key TEXT,
  thumbnail_url TEXT,
  alt_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE INDEX idx_projects_public ON projects (published, featured, sort_order);
CREATE INDEX idx_project_media_project ON project_media (project_id, sort_order);

INSERT INTO projects (
  title,
  slug,
  short_description,
  full_description,
  tech_stack,
  live_url,
  repo_url,
  thumbnail_url,
  featured,
  published,
  sort_order
) VALUES
(
  'Caelum Urban Stay',
  'caelum-urban-stay',
  'Full-stack hotel management system with real-time KDS, Guest PWA, and Flutter Staff App.',
  'Unified fragmented hotel operations across front desk, kitchen, and housekeeping using an event-driven Go backend with PostgreSQL, Redis, RabbitMQ, and WebSockets for sub-second state synchronization.

Key Features Built:
• Real-time Kitchen Display System (KDS) with live ticket prioritization
• Next.js Guest PWA for QR room-service ordering and digital check-in
• Flutter Staff App for housekeeping dispatch and room readiness sync',
  '["Go","PostgreSQL","Redis","RabbitMQ","WebSockets","Next.js","Flutter","Docker"]',
  'https://caelum-stay.alsyabella.dev',
  'https://github.com/abel1494/caelum-urban-stay',
  'https://lh3.googleusercontent.com/aida/ALJJyrCU-dSeooDA0IVraah0sTAxkF8Fa8h-Ap2A9tfL0vKiKvKqGBWiEytGfEOymBAom2AZ4pkJ05JS9zCSQ4Hh-NoMRVW9wdOGxt-_Xf68CLJC_AXu578wm4Ct2pYFwq-8VsORp26Klcn1PUvw6ydB92vLIxj4J8RgS8z1oNzZVIwkmvfSTGU5-OXE4J7OxiFt-QcVsBs9117c-1_28RixX9cBtvvAVjKzIK_LNjuRqo9xDSHeLSl-_1GPorw',
  1,
  1,
  1
),
(
  'Novel Chemicals Discovery Agent',
  'novel-chemicals-discovery-agent',
  'Autonomous molecular discovery powered by Gemini API, LangChain, and RDKit.',
  'An autonomous research agent that proposes, validates, and ranks novel chemical candidates. The pipeline combines language-model planning with cheminformatics scoring and property prediction.

Key Features Built:
• Multi-step molecule generation and refinement workflow
• RDKit-based property and validity checks
• Structured experiment reports for research teams',
  '["Python","Gemini API","LangChain","RDKit","FastAPI"]',
  'https://github.com/abel1494',
  'https://github.com/abel1494',
  'https://lh3.googleusercontent.com/aida/ALJJyrDc5oO2GCdlScha3gX7JIDWUizse-nKXtzmEcNrgFxkG9ptefBgdd9Q1d-JvGI_JrX9dMXX2wULJsr5PEO2nKHCe1lKCLY4GhASEtcSvXz9Xk-x-5go0bfjtBAvoxkTRB8Uljo5gxkxVk6Gy4d-rhcTd_iJXN_S_UaomcWIupAH0Lu_fr5kBl-fnsFJhGu589z3bktQf5kMXqBgVk6V5EFg9Vyom58h35XertET-gmIVkUGPaHw-LFO9EExRRhjJeQDFQ',
  1,
  1,
  2
),
(
  'Academic Knowledge Assistant (RAG)',
  'academic-knowledge-assistant',
  'Vector database retrieval and context synthesis engine built for thesis research.',
  'A retrieval-augmented assistant that ingests academic papers, builds a searchable vector index, and synthesizes grounded answers with source references.

Key Features Built:
• Document ingestion and semantic chunking pipeline
• Hybrid vector and keyword retrieval
• Citation-aware answer synthesis for research workflows',
  '["Python","RAG","pgvector","ChromaDB","FastAPI","LLM"]',
  'https://github.com/abel1494',
  'https://github.com/abel1494',
  'https://lh3.googleusercontent.com/aida/ALJJyrCrtobzgZrQDCzzH9EUZdx1WwJ2J7JlaKGQZtUJK3fSvtZ7Llrv8ABsSG532tk4GxBskggzyoh7hoiMDRF6Qtq-Lz_mOHuxqhaO2cwmnCeUMqgGIzc5QB-8PUrWp68QmM4Zk8AWw8wmx7VJ39dxn4JKBHFyequ3PaBkpHmDeTzn8f8gVgybgWlhWgetZBhQgEy2kgjhkb3-FuCk42m28D9L8deEDzAH1MSNSe4hPr-PPAdV-05qj4vNk1WNTDretQ',
  1,
  1,
  3
),
(
  'AI vs. Human Text Detection',
  'ai-vs-human-text-detection',
  'Machine learning classifier for distinguishing human and machine-generated text.',
  'A text classification project comparing classical machine learning and transformer-based representations for generated-text detection.

Key Features Built:
• Feature engineering and model benchmarking
• Cross-validation and error analysis
• Simple inference interface for batch text scoring',
  '["Python","Scikit-learn","NLP","Transformers"]',
  'https://github.com/abel1494',
  'https://github.com/abel1494',
  'https://lh3.googleusercontent.com/aida/ALJJyrDstfIEm5TUA-UW6K1MKbhM4eJyILtnLqEEtVeCdna1kivB2SQBrnKx4pZ1j46UkYPypLD4H8c5EQCJ4iCSc9KrBbI-1DHyFuo9H3EsX1FRoDmywcNRf5cod9XMTknisghg4JK5SrLIQyWIEdtqVIkQex_1aJG_MKUc-z3KzSVzGKxaF_NviYyC6ZYB7_gb5Hm6xQTJeZg1gvkV_bkY-opQ0FMx7P3_18UG0ZZHAfpIev_9CKnoDnHnIoug',
  0,
  1,
  4
),
(
  'Frappe Billing Flow Automation',
  'frappe-billing-flow-automation',
  'Zone-area automation across Job Order, Billing Staging, and Sales Invoice modules.',
  'Production Frappe backend work that automated enterprise billing data flow and added dynamic filtering for finance staging transactions.

Key Features Built:
• Zone-area data flow automation across billing modules
• Dynamic master customer configuration
• Multi-parameter filters for finance staging transactions',
  '["Python","Frappe Framework","MariaDB","PostgreSQL","REST API"]',
  'https://github.com/abel1494',
  'https://github.com/abel1494',
  'https://lh3.googleusercontent.com/aida/ALJJyrDc5oO2GCdlScha3gX7JIDWUizse-nKXtzmEcNrgFxkG9ptefBgdd9Q1d-JvGI_JrX9dMXX2wULJsr5PEO2nKHCe1lKCLY4GhASEtcSvXz9Xk-x-5go0bfjtBAvoxkTRB8Uljo5gxkxVk6Gy4d-rhcTd_iJXN_S_UaomcWIupAH0Lu_fr5kBl-fnsFJhGu589z3bktQf5kMXqBgVk6V5EFg9Vyom58h35XertET-gmIVkUGPaHw-LFO9EExRRhjJeQDFQ',
  0,
  1,
  5
),
(
  'Driver QR Validation API',
  'driver-qr-validation-api',
  'Backend QR validation service for mobile driver workflows.',
  'A backend validation API that issues and verifies QR payloads for mobile driver operations, integrated with customer configuration and audit logging.

Key Features Built:
• Signed QR validation endpoint
• Mobile-ready API contract
• Safe metadata checks and CI-tested releases',
  '["Go","REST API","PostgreSQL","CI/CD"]',
  'https://github.com/abel1494',
  'https://github.com/abel1494',
  'https://lh3.googleusercontent.com/aida/ALJJyrCrtobzgZrQDCzzH9EUZdx1WwJ2J7JlaKGQZtUJK3fSvtZ7Llrv8ABsSG532tk4GxBskggzyoh7hoiMDRF6Qtq-Lz_mOHuxqhaO2cwmnCeUMqgGIzc5QB-8PUrWp68QmM4Zk8AWw8wmx7VJ39dxn4JKBHFyequ3PaBkpHmDeTzn8f8gVgybgWlhWgetZBhQgEy2kgjhkb3-FuCk42m28D9L8deEDzAH1MSNSe4hPr-PPAdV-05qj4vNk1WNTDretQ',
  0,
  0,
  6
);

INSERT INTO project_media (project_id, type, url, thumbnail_url, alt_text, sort_order) VALUES
((SELECT id FROM projects WHERE slug = 'caelum-urban-stay'), 'video', 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', 'https://lh3.googleusercontent.com/aida/ALJJyrCU-dSeooDA0IVraah0sTAxkF8Fa8h-Ap2A9tfL0vKiKvKqGBWiEytGfEOymBAom2AZ4pkJ05JS9zCSQ4Hh-NoMRVW9wdOGxt-_Xf68CLJC_AXu578wm4Ct2pYFwq-8VsORp26Klcn1PUvw6ydB92vLIxj4J8RgS8z1oNzZVIwkmvfSTGU5-OXE4J7OxiFt-QcVsBs9117c-1_28RixX9cBtvvAVjKzIK_LNjuRqo9xDSHeLSl-_1GPorw', 'Caelum Urban Stay real-time Kitchen Display System walkthrough video', 1),
((SELECT id FROM projects WHERE slug = 'caelum-urban-stay'), 'image', 'https://lh3.googleusercontent.com/aida/ALJJyrC1U2RD7p6nUnA8XyI6GylcWaZ57P0-MxKstpsLufoZD--a3DBPsUToWevucqgWZcko8dRs8H03FepgidWMCYtQEZj6iSk4P8DMZAbW1OHrG2HkD4Cj8MDSELu7SiBW0ZdA349dM_oM06EtS3s5nQd5R79tQSJ4ps8OPIYjz_OqPLYp2sFWbGS2G6lR2gABByxpyIQBJGzPreuGGtedxyxN3bUt9ARUJLEwzePjJuQaJxsPmhkLA6FD0CsNyKhW', NULL, 'Caelum Urban Stay operations dashboard', 2),
((SELECT id FROM projects WHERE slug = 'caelum-urban-stay'), 'image', 'https://lh3.googleusercontent.com/aida/ALJJyrC7EWl34mgvOzeHw7IEFQSX6d8t_46jugBLPcfYU95ju0S8Py92U4teDnF5gndN58uloGyiD2By3NZ_HQfCYQ5xReIJubEjN_Xcv9MMAT9uZT2HBP2rcBV9I5hZdwQbjU06ahooHm_HWNh7DJ0coGR5KtoQ06GCg6FvTGuVIyBHi8_ESZBGBUP6hu0Kfy2U-Ze8yzVQgWj7N5GZvyjVg4gC-_TLknZ3E_kmwiZnMfvbhO8qPt8n7_1psZU', NULL, 'Caelum Urban Stay guest PWA', 3),
((SELECT id FROM projects WHERE slug = 'caelum-urban-stay'), 'image', 'https://lh3.googleusercontent.com/aida/ALJJyrDvd51GIud1vADpTTp88NrdegpPABbkraI7YMhrT0lkEsZ_UcaVRN6513kPW2ObYDPIrccYEk46iIsf2TM4GMCzec2SFJmvNDik6DuTDRHDHuKyaM5GMQVoRN4cl8oZNOWO2JJZdnxyvIwgy4BMFRS5UqITiPFAIIL62q3PE3NNizpxIaa1QJLVi6tLGSLnZuUHmNnTpie1wL0ZjPSQUWp05Tm4H6cJV9GXzf6ccfjPvbrwTX7GAFiHtL7hMeVO', NULL, 'Caelum Urban Stay Flutter staff app', 4),
((SELECT id FROM projects WHERE slug = 'caelum-urban-stay'), 'image', 'https://lh3.googleusercontent.com/aida/ALJJyrD6hBt3fK-38bm5f1FnLDWP9p-qBveARQXc8TBzYwsu_NCejO0KKTFrNTi1tGUGuzhfproW3G9FGITBlzNpmt2owznot5IWyqys8RKnsmfZMUU5EJAULSFoxOABMJ4CMTPl6h7OudthPc2xUljjvqy8F8CWjR7cu4Qydg639oxDOqnANZ1m997FYOzk5ZhvBrk-T8l4Xj_x8vnXTBnt435eknOo7dcL0vrmvv1rheSHBcFSmbn26bHbM6P3snU', NULL, 'Event-driven architecture connecting Go, PostgreSQL, Redis, and RabbitMQ', 5),
((SELECT id FROM projects WHERE slug = 'novel-chemicals-discovery-agent'), 'image', 'https://lh3.googleusercontent.com/aida/ALJJyrDc5oO2GCdlScha3gX7JIDWUizse-nKXtzmEcNrgFxkG9ptefBgdd9Q1d-JvGI_JrX9dMXX2wULJsr5PEO2nKHCe1lKCLY4GhASEtcSvXz9Xk-x-5go0bfjtBAvoxkTRB8Uljo5gxkxVk6Gy4d-rhcTd_iJXN_S_UaomcWIupAH0Lu_fr5kBl-fnsFJhGu589z3bktQf5kMXqBgVk6V5EFg9Vyom58h35XertET-gmIVkUGPaHw-LFO9EExRRhjJeQDFQ', NULL, 'Novel Chemicals Discovery Agent interface', 1),
((SELECT id FROM projects WHERE slug = 'academic-knowledge-assistant'), 'image', 'https://lh3.googleusercontent.com/aida/ALJJyrCrtobzgZrQDCzzH9EUZdx1WwJ2J7JlaKGQZtUJK3fSvtZ7Llrv8ABsSG532tk4GxBskggzyoh7hoiMDRF6Qtq-Lz_mOHuxqhaO2cwmnCeUMqgGIzc5QB-8PUrWp68QmM4Zk8AWw8wmx7VJ39dxn4JKBHFyequ3PaBkpHmDeTzn8f8gVgybgWlhWgetZBhQgEy2kgjhkb3-FuCk42m28D9L8deEDzAH1MSNSe4hPr-PPAdV-05qj4vNk1WNTDretQ', NULL, 'Academic Knowledge Assistant retrieval interface', 1);
