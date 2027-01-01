import { FeaturedProjectsCarousel } from "@/components/portfolio/featured-projects-carousel";
import { Reveal } from "@/components/portfolio/reveal";
import { DEFAULT_PORTRAIT_URL } from "@/lib/portfolio-constants";
import {
  getCertificates,
  getExperiences,
  getProfileSettings,
  getPublishedProjects,
  getSkills,
} from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export default async function PortfolioHomePage() {
  const [projects, experiences, skills, certificates, profile] = await Promise.all([
    getPublishedProjects(),
    getExperiences(),
    getSkills(),
    getCertificates(),
    getProfileSettings(),
  ]);
  const featuredCount = projects.filter((project) => project.featured).length || projects.length;
  const skillGroups = Array.from(new Set(skills.map((skill) => skill.category))).map((title) => ({
    title,
    items: skills.filter((skill) => skill.category === title),
  }));
  const education = certificates.find((item) => item.issuer.toLowerCase().includes("gunadarma"));
  const credentials = certificates.filter((item) => item.id !== education?.id);
  const cvHref = profile.cvUrl ?? "#contact";
  const avatarSrc = profile.avatarUrl || DEFAULT_PORTRAIT_URL;

  return (
    <div className="portfolio-root relative flex min-h-screen flex-col overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="ambient-orb-sakura absolute -left-24 -top-32 h-[520px] w-[520px] rounded-full" />
        <div className="ambient-orb-plum absolute -right-32 top-[35%] h-[560px] w-[560px] rounded-full" />
        <div className="ambient-orb-sakura absolute bottom-[-120px] left-[25%] h-[480px] w-[480px] rounded-full" />
      </div>

      <header className="fixed inset-x-0 top-4 z-40 px-4 md:px-6">
        <div className="mx-auto max-w-6xl">
          <nav
            aria-label="Primary navigation"
            className="liquid-glass-sakura flex flex-wrap items-center justify-between gap-4 rounded-full px-6 py-2.5"
          >
            <a
              href="#"
              className="inline-flex items-center gap-2 text-base font-semibold text-mist transition-colors hover:text-pink-soft"
            >
              <img
                src="/assets/logo-as.png"
                alt="AS Sakura Neural logo"
                width={32}
                height={32}
                className="neon-glow-subtle h-8 w-8 rounded-[10px] object-cover"
              />
              <span>Alsyabella</span>
            </a>

            <ul className="hidden items-center gap-6 md:flex">
              {[
                ["Projects", "#projects"],
                ["Experience", "#experience"],
                ["Tech Stack", "#tech-stack"],
                ["Credentials", "#credentials"],
                ["Contact", "#contact"],
              ].map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    className="text-sm font-medium text-muted transition-colors hover:text-pink-soft"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>

            <a
              href={cvHref}
              className="sakura-pill-btn inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-ink transition-all hover:opacity-95"
            >
              Download CV
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1 pt-28">
        <section className="mx-auto max-w-6xl px-6 pb-16 pt-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <Reveal className="flex flex-col items-start gap-6 lg:col-span-7">
              <h1 className="text-balance text-[32px] font-bold leading-[1.2] tracking-[-0.5px] text-mist md:text-5xl md:leading-[1.17] md:tracking-[-0.75px]">
                {profile.headline}
              </h1>

              <p className="max-w-[65ch] text-pretty text-[17px] leading-7 text-muted">
                {profile.lead}
              </p>

              <div className="grid w-full max-w-lg grid-cols-3 gap-4">
                {[
                  [profile.gpa || "—", "GPA / 4.00"],
                  [String(featuredCount), "Featured Projects"],
                  [String(credentials.length), "Certifications"],
                ].map(([value, label]) => (
                  <div key={label} className="liquid-glass flex flex-col gap-1 rounded-[18px] px-4 py-4">
                    <span className="text-2xl font-semibold tabular-nums text-pink-soft">{value}</span>
                    <span className="text-xs font-medium text-muted">{label}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href={cvHref}
                  className="sakura-pill-btn inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold text-ink transition-all hover:opacity-95"
                >
                  Download CV
                </a>
                <a
                  href="#projects"
                  className="liquid-glass-pill inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-medium text-mist transition-colors hover:border-sakura"
                >
                  Explore Projects
                </a>
              </div>
            </Reveal>

            <Reveal className="flex justify-center lg:col-span-5 lg:justify-end" delay={0.1}>
              <div className="liquid-glass-sakura w-full max-w-sm rounded-[24px] p-3">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px]">
                  <img
                    src={avatarSrc}
                    alt="Portrait of Alsyabella Saputra, Fullstack and Applied AI Solutions Engineer"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="experience" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-16">
          <Reveal className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium uppercase tracking-wider text-pink-soft">
                EXPERTISE
              </span>
              <h2 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
                Work Experience
              </h2>
            </div>

            {experiences.length === 0 ? (
              <div className="liquid-glass rounded-[24px] p-8 text-center text-muted">
                No experience entries yet.
              </div>
            ) : (
              experiences.map((experience) => (
                <article
                  key={experience.id}
                  className="liquid-glass relative overflow-hidden rounded-[24px] border-l-4 border-sakura p-8"
                >
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex flex-col gap-1">
                        <h3 className="text-2xl font-semibold leading-8 text-mist">{experience.role}</h3>
                        <p className="text-base font-semibold text-pink-soft">{experience.company}</p>
                      </div>
                      {experience.dateRange ? (
                        <span className="liquid-glass-pill rounded-full px-4 py-1.5 text-xs font-medium tabular-nums text-pink-light">
                          {experience.dateRange}
                        </span>
                      ) : null}
                    </div>

                    {experience.bulletPoints.length > 0 ? (
                      <ul className="flex list-disc flex-col gap-2 pl-6 text-[15px] leading-6 text-muted">
                        {experience.bulletPoints.map((point, index) => (
                          <li key={`${experience.id}-${index}`}>{point}</li>
                        ))}
                      </ul>
                    ) : null}

                    {experience.techTags.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {experience.techTags.map((item) => (
                          <span
                            key={item}
                            className="liquid-glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-pink-light"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </article>
              ))
            )}
          </Reveal>
        </section>

        <section id="projects" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-16">
          <Reveal className="flex flex-col gap-8">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium uppercase tracking-wider text-pink-soft">
                PORTFOLIO SHOWCASE
              </span>
              <h2 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
                Some of My Recent Work
              </h2>
            </div>

            {projects.length > 0 ? (
              <FeaturedProjectsCarousel projects={projects} />
            ) : (
              <div className="liquid-glass rounded-[24px] p-8 text-center text-muted">
                No published projects yet.
              </div>
            )}
          </Reveal>
        </section>

        <section id="tech-stack" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-16">
          <Reveal className="flex flex-col gap-8">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium uppercase tracking-wider text-pink-soft">
                CAPABILITIES
              </span>
              <h2 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
                Skills &amp; Tech Stack
              </h2>
            </div>

            {skillGroups.length === 0 ? (
              <div className="liquid-glass rounded-[24px] p-8 text-center text-muted">
                No skills added yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {skillGroups.map((group) => (
                  <div key={group.title} className="liquid-glass flex flex-col gap-4 rounded-[24px] p-8">
                    <h3 className="text-xl font-semibold leading-7 text-mist">{group.title}</h3>
                    <div className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <span
                          key={item.id}
                          className="liquid-glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-pink-light"
                        >
                          {item.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Reveal>
        </section>

        <section id="credentials" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-16">
          <Reveal className="flex flex-col gap-8">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium uppercase tracking-wider text-pink-soft">
                CREDENTIALS
              </span>
              <h2 className="text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
                Education &amp; Certifications
              </h2>
            </div>

            {education ? (
              <div className="liquid-glass-sakura flex flex-col justify-between gap-6 rounded-[24px] border-l-4 border-sakura p-8 md:flex-row md:items-center">
                <div className="flex flex-col gap-1">
                  <h3 className="text-2xl font-semibold leading-8 text-mist">{education.issuer}</h3>
                  <p className="text-[15px] leading-6 text-muted">
                    {[education.title, education.subtitle].filter(Boolean).join(" • ")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="liquid-glass-pill rounded-full px-4 py-1.5 text-xs font-medium tabular-nums text-pink-soft">
                    {profile.gpa ? `${profile.gpa} GPA / 4.00` : "GPA / 4.00"}
                  </span>
                  {education.dateRange ? (
                    <span className="liquid-glass-pill rounded-full px-4 py-1.5 text-xs font-medium text-pink-light">
                      {education.dateRange}
                    </span>
                  ) : null}
                  {education.subtitle.toLowerCase().includes("gdsc") ? (
                    <span className="liquid-glass-pill rounded-full px-4 py-1.5 text-xs font-medium text-pink-light">
                      GDSC Core Member
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}

            {credentials.length > 0 ? (
              <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
                {credentials.map((certificate) => (
                  <article
                    key={certificate.id}
                    className="liquid-glass sakura-top-rim flex flex-col justify-between gap-4 rounded-[18px] p-6"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-pink-soft">{certificate.issuer}</span>
                      <h4 className="text-base font-semibold leading-6 text-mist">{certificate.title}</h4>
                      {certificate.dateRange ? (
                        <span className="text-xs tabular-nums text-muted">{certificate.dateRange}</span>
                      ) : null}
                      {certificate.subtitle ? (
                        <p className="text-[13px] leading-5 text-muted">{certificate.subtitle}</p>
                      ) : null}
                    </div>
                    {certificate.credentialUrl ? (
                      <a
                        href={certificate.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-pink-soft hover:underline"
                      >
                        View Credential ↗
                      </a>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : null}
          </Reveal>
        </section>

        <section id="download-cv" className="mx-auto max-w-6xl scroll-mt-28 px-6 py-16">
          <Reveal className="liquid-glass-sakura flex flex-col items-center gap-6 rounded-[24px] p-8 text-center md:p-16">
            <h2 className="max-w-xl text-balance text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
              Ready to engineer your next scalable backend or AI system?
            </h2>
            <a
              href="#contact"
              className="sakura-pill-btn inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm font-semibold text-ink transition-all hover:opacity-95"
            >
              Download CV
            </a>
          </Reveal>
        </section>
      </main>

      <footer id="contact" className="scroll-mt-28 border-t border-line bg-ink-lowest/70">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 py-8 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <img
              src="/assets/logo-as.png"
              alt="AS Sakura Neural logo"
              width={24}
              height={24}
              className="neon-glow-subtle h-6 w-6 rounded-lg object-cover"
            />
            <span className="text-[13px] leading-5 text-muted">© 2026 Alsyabella Saputra</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#projects" className="text-sm text-muted transition-colors hover:text-pink-soft">
              Navigation
            </a>
            <a href="#credentials" className="text-sm text-muted transition-colors hover:text-pink-soft">
              Credentials
            </a>
            {profile.linkedinUrl ? (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted transition-colors hover:text-pink-soft"
              >
                LinkedIn
              </a>
            ) : null}
            {profile.githubUrl ? (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted transition-colors hover:text-pink-soft"
              >
                GitHub
              </a>
            ) : null}
            <a href={`mailto:${profile.email}`} className="text-sm text-pink-soft hover:underline">
              {profile.email}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
