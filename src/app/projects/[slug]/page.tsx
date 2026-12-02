import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import ProjectGallery from "@/components/project-gallery";
import {
  categoryLabel,
  getProject,
  getProjectsByCategory,
  projects,
  statusLabel,
} from "@/data/projects";
import { siteConfig } from "@/data/site-config";
import { parseVideo } from "@/lib/video";

type Params = { slug: string };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: `${project.title} — ${categoryLabel[project.category]}`,
    description: project.shortDescription,
    robots: project.status === "placeholder" ? { index: false, follow: true } : undefined,
    ...(siteConfig.url ? { alternates: { canonical: `/projects/${project.slug}` } } : {}),
    openGraph: {
      title: project.title,
      description: project.shortDescription,
      type: "article",
      images: [{ url: project.thumbnail }],
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const siblings = getProjectsByCategory(project.category);
  const next = siblings[(siblings.findIndex((p) => p.id === project.id) + 1) % siblings.length];
  const video = project.category === "video" ? parseVideo(project.videoUrl) : null;
  const galleryLabel = project.category === "web" ? "Screenshots" : "Gallery";
  const galleryCursor = project.category === "graphic" ? "View Design" : "View Project";

  return (
    <>
      <main id="main" className="bg-[var(--background)] pb-24 pt-28 sm:pt-36">
        <article className="container-x">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition-colors hover:text-[var(--accent)]"
          >
            <Icon name="arrowLeft" className="size-4" />
            Back to projects
          </Link>

          <header className="mt-8 max-w-4xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-neutral-950 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white">
                {categoryLabel[project.category]}
              </span>
              {project.projectType && (
                <span className="rounded-full border border-black/20 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em]">
                  {project.projectType}
                </span>
              )}
              {project.conceptLabel && (
                <span className="rounded-full border border-[#1d4ed8]/35 bg-[#1d4ed8]/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#1d4ed8]">
                  {project.conceptLabel}
                </span>
              )}
              <span className="rounded-full border border-black/20 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em]">
                {statusLabel[project.status]}
              </span>
            </div>
            <h1 className="mt-6 font-display text-6xl uppercase leading-[0.95] tracking-tight sm:text-8xl">
              {project.title}
            </h1>
            <p className="mt-6 max-w-2xl text-xl text-neutral-600">{project.shortDescription}</p>
          </header>

          {project.status === "placeholder" && (
            <p
              role="note"
              className="mt-8 rounded-2xl border border-dashed border-[var(--accent)]/60 bg-[var(--accent)]/5 p-5 text-sm text-neutral-700"
            >
              <strong>Placeholder entry.</strong> This page is a template. Edit it in{" "}
              <code className="rounded bg-black/5 px-1.5 py-0.5">src/data/projects.ts</code> — title, description, tools,
              images, links — then change its status to <code className="rounded bg-black/5 px-1.5 py-0.5">completed</code>.
            </p>
          )}

          {/* hero: real playback for videos preserving natural aspect ratio, full image otherwise. */}
          <div className="mt-12 flex items-center justify-center overflow-hidden rounded-[2rem] bg-neutral-900 p-2 sm:p-4">
            {video?.kind === "file" ? (
              <video
                controls
                preload="metadata"
                playsInline
                poster={project.thumbnail}
                style={{ aspectRatio: project.aspectRatio ?? "16 / 9" }}
                className="max-h-[75svh] w-auto max-w-full rounded-xl bg-black object-contain"
              >
                <source src={video.src} />
                Your browser does not support HTML5 video.
              </video>
            ) : video?.kind === "embed" ? (
              <iframe
                src={video.src}
                title={`${project.title} — video`}
                className="aspect-video w-full"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div
                style={{ aspectRatio: project.aspectRatio ?? "16 / 9" }}
                className="relative max-h-[78svh] w-full max-w-4xl"
              >
                <Image
                  src={project.thumbnail}
                  alt={`${project.title} cover`}
                  fill
                  priority
                  unoptimized={project.category === "graphic"}
                  sizes="(max-width: 1280px) 100vw, 1000px"
                  className="object-contain"
                />
                {project.category === "video" && (
                  <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-sm text-white/90">
                    No video has been added to this project yet. Set <code>videoUrl</code> in{" "}
                    <code>src/data/projects.ts</code> (a file in <code>/public/videos</code>, or a YouTube / Vimeo link).
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-16 grid gap-16 lg:grid-cols-[1.6fr_1fr]">
            <div className="space-y-12">
              {project.caseStudy && (
                <>
                  <section aria-labelledby="overview">
                    <h2 id="overview" className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--accent)]">
                      Project overview
                    </h2>
                    <p className="mt-4 text-lg leading-relaxed text-neutral-700">{project.caseStudy.overview}</p>
                  </section>
                  <section aria-labelledby="contribution">
                    <h2
                      id="contribution"
                      className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--accent)]"
                    >
                      My contribution
                    </h2>
                    <p className="mt-4 text-lg leading-relaxed text-neutral-700">{project.caseStudy.contribution}</p>
                    {project.caseStudy.highlights?.length ? (
                      <ul className="mt-5 list-disc space-y-2 pl-5 text-neutral-700">
                        {project.caseStudy.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                </>
              )}
            </div>

            <aside className="space-y-10">
              <section aria-labelledby="tools">
                <h2 id="tools" className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--accent)]">
                  {project.category === "video" ? "Software" : project.category === "graphic" ? "Tools" : "Tech stack"}
                </h2>
                {project.tools.length ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {project.tools.map((t) => (
                      <li key={t} className="rounded-full border border-black/15 px-4 py-2 text-sm">
                        {t}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-neutral-500">To be added.</p>
                )}
              </section>

              {(project.liveUrl || project.githubUrl) && (
                <section aria-labelledby="links">
                  <h2 id="links" className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--accent)]">
                    Links
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {project.liveUrl && (
                      <li>
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 font-medium hover:text-[var(--accent)]"
                        >
                          {project.liveLabel ?? "Visit live site"} <Icon name="arrowUpRight" className="size-4" />
                        </a>
                      </li>
                    )}
                    {project.githubUrl && (
                      <li>
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 font-medium hover:text-[var(--accent)]"
                        >
                          Source code <Icon name="arrowUpRight" className="size-4" />
                        </a>
                      </li>
                    )}
                  </ul>
                </section>
              )}
            </aside>
          </div>

          {project.gallery?.length ? (
            <section aria-labelledby="gallery" className="mt-20">
              <h2 id="gallery" className="mb-6 font-display text-4xl uppercase tracking-tight">
                {galleryLabel}
              </h2>
              <ProjectGallery images={project.gallery} label={project.title} cursorLabel={galleryCursor} />
            </section>
          ) : null}

          <nav
            aria-label="More projects"
            className="mt-24 flex flex-wrap items-center justify-between gap-6 border-t border-black/15 pt-10"
          >
            <Link href="/#projects" className="inline-flex items-center gap-2 font-medium hover:text-[var(--accent)]">
              <Icon name="arrowLeft" className="size-4" /> Back to projects
            </Link>
            {next && next.id !== project.id && (
              <Link
                href={`/projects/${next.slug}`}
                className="inline-flex items-center gap-2 font-medium hover:text-[var(--accent)]"
              >
                Next: {next.title} <Icon name="arrowRight" className="size-4" />
              </Link>
            )}
          </nav>
        </article>
      </main>
    </>
  );
}
