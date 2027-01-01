import { notFound } from "next/navigation";
import { ProjectCarousel } from "@/components/portfolio/project-carousel";
import { ProjectTransitionLink } from "@/components/portfolio/project-transition";
import { getProjectBySlug } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const descriptionLines = project.fullDescription
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div
      data-project-shell
      className="app-open-shell portfolio-root relative flex min-h-screen flex-col overflow-x-hidden"
    >
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="ambient-orb-sakura absolute -left-24 -top-24 h-[520px] w-[520px] rounded-full" />
        <div className="ambient-orb-plum absolute -right-32 bottom-[-120px] h-[560px] w-[560px] rounded-full" />
      </div>

      <header className="px-4 pt-4 md:px-6">
        <div className="mx-auto max-w-6xl">
          <nav
            aria-label="Breadcrumb navigation"
            className="liquid-glass-sakura flex items-center justify-between rounded-full px-6 py-2.5"
          >
            <ProjectTransitionLink
              href="/#projects"
              title={project.title}
              imageUrl={project.thumbnailUrl}
              mode="close"
              className="inline-flex items-center gap-1 text-sm font-medium text-pink-soft transition-colors hover:text-pink-light"
            >
              ← Back to Projects
            </ProjectTransitionLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10 lg:py-16">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[3fr_2fr]">
          <ProjectCarousel
            title={project.title}
            media={project.media ?? []}
            fallbackImage={project.thumbnailUrl}
          />

          <aside className="liquid-glass flex flex-col gap-6 rounded-[24px] p-8">
            <div className="flex flex-col items-start gap-2">
              <h1 className="text-balance text-[26px] font-semibold leading-[1.3] tracking-[-0.25px] text-mist md:text-4xl md:leading-[1.22] md:tracking-[-0.5px]">
                {project.title}
              </h1>
            </div>

            <div className="flex flex-col gap-4 border-t border-line pt-6">
              {descriptionLines.map((line, index) =>
                line.startsWith("•") ? (
                  <div key={`${line}-${index}`} className="flex gap-2 text-[15px] leading-6 text-muted">
                    <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full bg-pink-soft" />
                    <span>{line.replace(/^•\s*/, "")}</span>
                  </div>
                ) : (
                  <p key={`${line}-${index}`} className="text-pretty text-[15px] leading-6 text-muted">
                    {line}
                  </p>
                ),
              )}
            </div>

            {project.techStack.length > 0 ? (
              <div className="flex flex-col gap-2 border-t border-line pt-6">
                <h2 className="text-xs font-medium uppercase tracking-wider text-pink-soft">Tech Stack</h2>
                <div className="flex flex-wrap items-center gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="liquid-glass-pill rounded-full px-3.5 py-1 text-xs font-medium text-pink-light"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {project.liveUrl || project.repoUrl ? (
              <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sakura-pill-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-ink transition-all hover:opacity-95"
                  >
                    Live Demo ↗
                  </a>
                ) : null}
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="liquid-glass-pill inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-mist transition-colors hover:border-sakura"
                  >
                    GitHub Repo
                  </a>
                ) : null}
              </div>
            ) : null}
          </aside>
        </div>
      </main>
    </div>
  );
}
