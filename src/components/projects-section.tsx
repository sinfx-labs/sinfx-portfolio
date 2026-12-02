"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Maximize2,
  Minimize2,
  Play,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import GlassFolder, { type FolderFile } from "@/components/ui/glass-folder-cards";
import { AvatarCircles, type Avatar } from "@/registry/magicui/avatar-circles";
import {
  getProjectsByCategory,
  projectFolders,
  statusLabel,
  type Project,
  type ProjectCategory,
} from "@/data/projects";
import { parseVideo } from "@/lib/video";
import { cn } from "@/lib/utils";

const INITIAL_CATEGORY_INDEX = 1; // Graphic Design, matching the reference

// Add approved local client/collaborator portrait paths under public/images/collaborators/
// once verified; while empty, the avatar row stays hidden rather than showing placeholder photos.
export const approvedCollaboratorAvatars: Avatar[] = [];

export const VERIFIED_COLLABORATOR_OVERFLOW = 0;

const CAROUSEL_SPRING = {
  type: "spring" as const,
  stiffness: 190,
  damping: 26,
  mass: 0.9,
};

/* -------------------------------------------------------------------------- */
/* 1. Web Projects — Browser Showcase                                         */
/* -------------------------------------------------------------------------- */

function getBrowserAddress(project: Project): string {
  if (project.liveUrl) {
    try {
      return new URL(project.liveUrl).hostname;
    } catch {
      return `${project.slug}.sinan.dev`;
    }
  }
  return `${project.slug}.sinan.dev`;
}

function WebBrowserShowcase({ items }: { items: Project[] }) {
  const [featuredId, setFeaturedId] = useState<string>(items[0]?.id ?? "");
  const featured = items.find((p) => p.id === featuredId) ?? items[0];

  if (!featured) return null;

  return (
    <div className="space-y-10">
      {/* Featured Browser Window + Editorial Details */}
      <div className="grid items-center gap-8 rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_24px_60px_-18px_rgba(8,20,63,0.14)] backdrop-blur-xl sm:p-8 lg:grid-cols-12 lg:gap-10">
        {/* Browser Frame (7 cols) */}
        <div className="overflow-hidden rounded-2xl border border-[#08143F]/12 bg-[#0b1530] shadow-xl lg:col-span-7">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#081126] px-4 py-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-rose-400/80" />
              <span className="size-2.5 rounded-full bg-amber-400/80" />
              <span className="size-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <div className="flex items-center gap-1.5 rounded-md bg-white/[0.07] px-3 py-1 font-mono text-[11px] text-blue-200/85">
              <Globe aria-hidden="true" className="size-3 text-blue-400" />
              <span className="truncate max-w-[220px] sm:max-w-xs">{getBrowserAddress(featured)}</span>
            </div>
            <span className="w-8" aria-hidden="true" />
          </div>

          <Link
            href={`/projects/${featured.slug}`}
            data-cursor-state="view"
            style={{ aspectRatio: featured.aspectRatio ?? "16 / 10" }}
            className="group relative block w-full overflow-hidden bg-[#0a1329]"
          >
            <Image
              src={featured.thumbnail}
              alt={featured.title}
              fill
              sizes="(max-width: 1024px) 92vw, 55vw"
              className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </Link>
        </div>

        {/* Project Details (5 cols) */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1d4ed8]/25 bg-[#1d4ed8]/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1d4ed8]">
              {featured.projectType ?? "Featured Web Project"}
            </span>
            <h4 className="mt-3 font-sans text-2xl font-bold leading-snug tracking-tight text-[#08143F] sm:text-3xl">
              {featured.title}
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-[#354865] sm:text-base">
              {featured.shortDescription}
            </p>

            {featured.caseStudy?.contribution && (
              <div className="mt-5 rounded-2xl border border-[#08143F]/10 bg-white/65 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1d4ed8]">
                  Role &amp; Contribution
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#243654] sm:text-sm">
                  {featured.caseStudy.contribution}
                </p>
              </div>
            )}

            {featured.tools.length > 0 && (
              <div className="mt-5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#465875]">
                  Technologies
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Technologies used">
                  {featured.tools.map((tool) => (
                    <li
                      key={tool}
                      className="rounded-full border border-[#08143F]/12 bg-white/80 px-3 py-1 font-mono text-xs font-medium text-[#08143F]"
                    >
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={`/projects/${featured.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-6px_rgba(29,78,216,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#1e40af] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
            >
              <span>View details</span>
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>

            {featured.liveUrl && (
              <a
                href={featured.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#08143F]/20 bg-white/80 px-5 py-2.5 text-sm font-semibold text-[#08143F] transition-all hover:border-[#1d4ed8] hover:text-[#1d4ed8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
              >
                <span>{featured.liveLabel ?? "Visit live site"}</span>
                <ExternalLink aria-hidden="true" className="size-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Preview Rail for Switching & Exploring All Web Projects */}
      <div>
        <p className="mb-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#354865]">
          Select a project to preview in the browser frame
        </p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, idx) => {
            const isSelected = item.id === featured.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setFeaturedId(item.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    "group flex h-full w-full flex-col overflow-hidden rounded-2xl border p-3 text-left transition-all duration-200 backdrop-blur-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]",
                    isSelected
                      ? "border-[#1d4ed8] bg-white/95 shadow-[0_16px_38px_-12px_rgba(29,78,216,0.28)]"
                      : "border-white/75 bg-white/60 hover:-translate-y-0.5 hover:border-[#1d4ed8]/50 hover:bg-white/85",
                  )}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#0b1220]">
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 85vw, 24vw"
                      className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-3 px-1">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1d4ed8] line-clamp-1">
                      0{idx + 1} · {item.projectType ?? item.tools[0] ?? "Web"}
                    </span>
                    <h5 className="mt-1 font-sans text-sm font-bold text-[#08143F] line-clamp-1">
                      {item.title}
                    </h5>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Graphic Design — Poster Gallery + Accessible Lightbox                   */
/* -------------------------------------------------------------------------- */

function GraphicPosterGallery({ items }: { items: Project[] }) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  const openLightbox = useCallback((idx: number) => {
    lastTriggerRef.current = triggerRefs.current[idx];
    setZoomed(false);
    setLightboxIdx(idx);
  }, []);

  const closeLightbox = useCallback(() => {
    const returnEl = lastTriggerRef.current;
    setLightboxIdx(null);
    setZoomed(false);
    if (returnEl) {
      window.requestAnimationFrame(() => returnEl.focus({ preventScroll: true }));
    }
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      setZoomed(false);
      setLightboxIdx((curr) => {
        if (curr === null) return null;
        const nextIdx = (curr + delta + items.length) % items.length;
        lastTriggerRef.current = triggerRefs.current[nextIdx];
        return nextIdx;
      });
    },
    [items.length],
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus({ preventScroll: true });

    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepLightbox(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIdx, closeLightbox, stepLightbox]);

  return (
    <>
      <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, idx) => (
          <li key={item.id}>
            <button
              ref={(el) => {
                triggerRefs.current[idx] = el;
              }}
              type="button"
              data-cursor-state="view"
              onClick={() => openLightbox(idx)}
              aria-label={`Inspect ${item.title}${item.projectType ? ` — ${item.projectType}` : ""}`}
              className="group flex w-full flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/75 p-3.5 text-left shadow-[0_18px_45px_-16px_rgba(8,20,63,0.14)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#1d4ed8]/55 hover:bg-white/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
            >
              <div
                style={{ aspectRatio: item.aspectRatio ?? "4 / 5" }}
                className="relative w-full overflow-hidden rounded-2xl bg-[#f4f7fb]"
              >
                <Image
                  src={item.thumbnail}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 24vw"
                  className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>

              <div className="mt-3.5 flex w-full items-start justify-between gap-2 px-1 pb-1">
                <div className="min-w-0">
                  <h4 className="font-sans text-base font-bold leading-snug text-[#08143F]">
                    {item.title}
                  </h4>
                  {item.projectType && (
                    <p className="mt-0.5 text-xs font-medium text-[#354865]">
                      {item.projectType}
                    </p>
                  )}
                  {item.conceptLabel && (
                    <span className="mt-2 inline-block rounded-full border border-[#1d4ed8]/20 bg-[#1d4ed8]/8 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1d4ed8]">
                      {item.conceptLabel}
                    </span>
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[#1d4ed8]/25 bg-[#1d4ed8]/10 text-[#1d4ed8] transition-colors group-hover:bg-[#1d4ed8] group-hover:text-white"
                >
                  <ArrowUpRight className="size-3.5" />
                </span>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {/* Accessible Poster Lightbox Modal */}
      <AnimatePresence>
        {activeItem && lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="poster-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#040a1a]/90 p-3 backdrop-blur-xl sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative grid max-h-[94svh] w-full max-w-6xl items-stretch gap-5 overflow-y-auto rounded-3xl border border-white/15 bg-[#08122b] p-4 text-white shadow-2xl sm:p-6 lg:grid-cols-12 lg:gap-7"
            >
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close artwork viewer"
                className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0d193a]/90 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                <X aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Close</span>
              </button>

              {/* High-Resolution Artwork Stage (preserves original colors & aspect ratio) */}
              <div className="relative flex flex-col gap-2.5 lg:col-span-8">
                <div
                  className={cn(
                    "relative w-full overflow-auto rounded-2xl bg-[#0e172f]",
                    zoomed ? "h-[66svh] sm:h-[78svh] lg:h-[82svh]" : "h-[56svh] sm:h-[76svh] lg:h-[82svh]",
                  )}
                >
                  {zoomed ? (
                    <div className="min-w-[820px] p-2 sm:min-w-[960px]">
                      <Image
                        src={activeItem.thumbnail}
                        alt={activeItem.title}
                        width={1122}
                        height={1402}
                        unoptimized
                        className="mx-auto h-auto w-full rounded-xl object-contain"
                      />
                    </div>
                  ) : (
                    <div className="relative h-full w-full p-2 sm:p-3">
                      <Image
                        src={activeItem.thumbnail}
                        alt={activeItem.title}
                        fill
                        unoptimized
                        sizes="(max-width: 1024px) 94vw, 66vw"
                        className="object-contain"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <span className="font-mono text-[11px] text-slate-400">
                    {zoomed ? "Scroll or pan to inspect board details" : "Original aspect ratio preserved"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200 transition-colors hover:border-blue-400 hover:bg-blue-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    {zoomed ? (
                      <>
                        <Minimize2 aria-hidden="true" className="size-3.5" />
                        <span>Fit to view</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 aria-hidden="true" className="size-3.5" />
                        <span>Inspect full size</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-6 pt-2 lg:col-span-4 lg:pt-8">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-xs uppercase tracking-[0.22em] text-blue-400">
                      {lightboxIdx + 1} / {items.length}
                    </p>
                    {activeItem.conceptLabel && (
                      <span className="rounded-full border border-blue-400/35 bg-blue-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-200">
                        {activeItem.conceptLabel}
                      </span>
                    )}
                  </div>
                  <h4
                    id="poster-lightbox-title"
                    className="mt-3 font-sans text-2xl font-bold leading-snug text-white sm:text-3xl"
                  >
                    {activeItem.title}
                  </h4>
                  {activeItem.projectType && (
                    <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-blue-300">
                      {activeItem.projectType}
                    </p>
                  )}
                  <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base">
                    {activeItem.shortDescription}
                  </p>
                  {activeItem.caseStudy?.contribution && (
                    <p className="mt-3 text-xs leading-relaxed text-blue-200/80">
                      {activeItem.caseStudy.contribution}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {activeItem.tools.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] text-blue-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepLightbox(-1)}
                      aria-label="Previous artwork"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue-400 hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      <ChevronLeft aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepLightbox(1)}
                      aria-label="Next artwork"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue-400 hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      <ChevronRight aria-hidden="true" className="size-4" />
                    </button>
                  </div>

                  <Link
                    href={`/projects/${activeItem.slug}`}
                    onClick={closeLightbox}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    <span>Project details</span>
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Video Editing — Lazy-Loaded Responsive Motion Player Gallery            */
/* -------------------------------------------------------------------------- */

function getAspectOrientation(ratio?: string): "vertical" | "square" | "landscape" {
  if (!ratio) return "landscape";
  const parts = ratio.split("/").map((n) => Number(n.trim()));
  if (parts.length !== 2 || !parts[0] || !parts[1]) return "landscape";
  if (parts[1] > parts[0]) return "vertical";
  if (parts[0] === parts[1]) return "square";
  return "landscape";
}

function VideoFilmstripGallery({ items }: { items: Project[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const activeFilm = activeIndex !== null ? items[activeIndex] : null;
  const parsedVideo = activeFilm ? parseVideo(activeFilm.videoUrl) : null;
  const orientation = getAspectOrientation(activeFilm?.aspectRatio);

  const openPlayer = useCallback((idx: number) => {
    lastTriggerRef.current = triggerRefs.current[idx];
    setActiveIndex(idx);
  }, []);

  const closePlayer = useCallback(() => {
    videoRef.current?.pause();
    const returnEl = lastTriggerRef.current;
    setActiveIndex(null);
    if (returnEl) {
      window.requestAnimationFrame(() => returnEl.focus({ preventScroll: true }));
    }
  }, []);

  const stepVideo = useCallback(
    (delta: number) => {
      videoRef.current?.pause();
      setActiveIndex((curr) => {
        if (curr === null) return null;
        const nextIdx = (curr + delta + items.length) % items.length;
        lastTriggerRef.current = triggerRefs.current[nextIdx];
        return nextIdx;
      });
    },
    [items.length],
  );

  // Pause active video element when switching clips or unmounting
  useEffect(() => {
    const el = videoRef.current;
    return () => {
      el?.pause();
    };
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus({ preventScroll: true });

    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePlayer();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepVideo(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepVideo(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeIndex, closePlayer, stepVideo]);

  return (
    <>
      <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((film, idx) => {
          const cardOrientation = getAspectOrientation(film.aspectRatio);
          return (
            <li key={film.id}>
              <button
                ref={(el) => {
                  triggerRefs.current[idx] = el;
                }}
                type="button"
                data-cursor-state="play"
                onClick={() => openPlayer(idx)}
                aria-label={`Play ${film.title}${film.duration ? ` (${film.duration})` : ""}`}
                className="group flex w-full flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/75 p-4 text-left shadow-[0_18px_45px_-16px_rgba(8,20,63,0.14)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#1d4ed8]/55 hover:bg-white/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
              >
                {/* Poster Stage preserving clip aspect ratio without preloading video */}
                <div className="relative flex h-[340px] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#071126] p-3">
                  <div
                    style={{ aspectRatio: film.aspectRatio ?? "16 / 9" }}
                    className={cn(
                      "relative overflow-hidden rounded-xl bg-black shadow-lg",
                      cardOrientation === "vertical"
                        ? "h-full w-auto max-w-full"
                        : cardOrientation === "square"
                          ? "h-full w-auto max-w-full"
                          : "w-full",
                    )}
                  >
                    <Image
                      src={film.thumbnail}
                      alt={`${film.title} poster frame`}
                      fill
                      sizes="(max-width: 640px) 85vw, (max-width: 1024px) 44vw, 28vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="inline-flex size-14 items-center justify-center rounded-full border border-white/40 bg-[#1d4ed8]/90 text-white shadow-[0_12px_28px_rgba(29,78,216,0.6)] backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
                      <Play aria-hidden="true" className="ml-0.5 size-5 fill-current" />
                    </span>
                  </div>

                  {film.duration && (
                    <span className="absolute bottom-3 right-3 rounded-full bg-black/75 px-3 py-1 font-mono text-[11px] font-medium text-white">
                      {film.duration}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex w-full items-start justify-between gap-2 px-1 pb-1">
                  <div className="min-w-0">
                    <h4 className="font-sans text-base font-bold leading-snug text-[#08143F]">
                      {film.title}
                    </h4>
                    <p className="mt-0.5 text-xs font-medium text-[#354865]">
                      {film.projectType ?? "Motion Graphics"}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-[#1d4ed8]/25 bg-[#1d4ed8]/10 text-[#1d4ed8] transition-colors group-hover:bg-[#1d4ed8] group-hover:text-white"
                  >
                    <Play className="ml-0.5 size-3.5 fill-current" />
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Responsive Lazy-Requested Video Player Modal */}
      <AnimatePresence>
        {activeFilm && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-player-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closePlayer}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#040a1a]/90 p-3 backdrop-blur-xl sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative grid max-h-[94svh] w-full max-w-5xl items-center gap-6 overflow-y-auto rounded-3xl border border-white/15 bg-[#08122b] p-4 text-white shadow-2xl sm:p-7 md:grid-cols-12"
            >
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closePlayer}
                aria-label="Close video player"
                className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0d193a]/90 px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                <X aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Close</span>
              </button>

              {/* Aspect-Ratio-Preserving Player Container */}
              <div className="flex w-full items-center justify-center rounded-2xl bg-black/70 p-2 sm:p-4 md:col-span-7">
                <div
                  style={{ aspectRatio: activeFilm.aspectRatio ?? "16 / 9" }}
                  className={cn(
                    "relative overflow-hidden rounded-xl bg-black shadow-2xl",
                    orientation === "vertical"
                      ? "h-[min(70svh,620px)] w-auto max-w-full"
                      : orientation === "square"
                        ? "h-[min(66svh,520px)] w-auto max-w-full"
                        : "w-full max-h-[68svh]",
                  )}
                >
                  {parsedVideo?.kind === "file" ? (
                    <video
                      ref={videoRef}
                      key={parsedVideo.src}
                      src={parsedVideo.src}
                      poster={activeFilm.thumbnail}
                      controls
                      autoPlay
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain"
                    />
                  ) : parsedVideo?.kind === "embed" ? (
                    <iframe
                      key={parsedVideo.src}
                      src={parsedVideo.src}
                      title={activeFilm.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-slate-300">
                      Video source unavailable.
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-6 pt-1 md:col-span-5 md:pt-8">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-xs uppercase tracking-[0.22em] text-blue-400">
                      Clip {activeIndex + 1} of {items.length}
                    </p>
                    {activeFilm.duration && (
                      <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] text-blue-200">
                        {activeFilm.duration}
                      </span>
                    )}
                  </div>
                  <h4
                    id="video-player-title"
                    className="mt-3 font-sans text-2xl font-bold leading-snug text-white sm:text-3xl"
                  >
                    {activeFilm.title}
                  </h4>
                  {activeFilm.projectType && (
                    <p className="mt-1 font-mono text-xs uppercase tracking-[0.16em] text-blue-300">
                      {activeFilm.projectType}
                    </p>
                  )}
                  <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base">
                    {activeFilm.shortDescription}
                  </p>
                  {activeFilm.caseStudy?.contribution && (
                    <p className="mt-3 text-xs leading-relaxed text-blue-200/80">
                      {activeFilm.caseStudy.contribution}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {activeFilm.tools.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] text-blue-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepVideo(-1)}
                      aria-label="Previous video"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue-400 hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      <ChevronLeft aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepVideo(1)}
                      aria-label="Next video"
                      className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-white transition-colors hover:border-blue-400 hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                    >
                      <ChevronRight aria-hidden="true" className="size-4" />
                    </button>
                  </div>

                  <Link
                    href={`/projects/${activeFilm.slug}`}
                    onClick={closePlayer}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    <span>Project details</span>
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Projects Section                                                      */
/* -------------------------------------------------------------------------- */

export default function ProjectsSection() {
  const router = useRouter();
  const reduce = useReducedMotion();

  const [selectedIndex, setSelectedIndex] = useState<number>(INITIAL_CATEGORY_INDEX);
  const [folderOpen, setFolderOpen] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isShortViewport, setIsShortViewport] = useState<boolean>(false);

  const carouselRef = useRef<HTMLDivElement>(null);
  const galleryHeaderRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const update = () => {
      setIsMobile(window.innerWidth < 768);
      setIsShortViewport(window.innerHeight < 820);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const total = projectFolders.length;
  const activeFolder = projectFolders[selectedIndex];
  const activeProjects = getProjectsByCategory(activeFolder.category);

  const selectCategory = useCallback(
    (nextIndex: number) => {
      const normalized = ((nextIndex % total) + total) % total;
      setSelectedIndex(normalized);
    },
    [total],
  );

  const goPrev = useCallback(() => {
    selectCategory(selectedIndex - 1);
  }, [selectCategory, selectedIndex]);

  const goNext = useCallback(() => {
    selectCategory(selectedIndex + 1);
  }, [selectCategory, selectedIndex]);

  const openCategoryGallery = useCallback(() => {
    setFolderOpen(true);
    window.setTimeout(() => {
      galleryHeaderRef.current?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
    }, 120);
  }, [reduce]);

  const closeCategoryGallery = useCallback(() => {
    setFolderOpen(false);
    window.setTimeout(() => {
      carouselRef.current?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "center",
      });
    }, 60);
  }, [reduce]);

  const handleToggleFolder = useCallback(() => {
    if (folderOpen) closeCategoryGallery();
    else openCategoryGallery();
  }, [folderOpen, closeCategoryGallery, openCategoryGallery]);

  const onCarouselKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!swipeStart.current) return;
    const dx = e.clientX - swipeStart.current.x;
    const dy = e.clientY - swipeStart.current.y;
    swipeStart.current = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const folderWidth = isMobile ? 248 : isShortViewport ? 286 : 330;
  const showProjectsGrid = folderOpen || !!reduce;

  return (
    <section
      id="projects"
      aria-labelledby="projects-selected-heading"
      className="section-screen relative flex scroll-mt-24 flex-col justify-center overflow-hidden bg-[#cbe0f7] pb-12 pt-24 text-[#08143F] sm:pb-14 sm:pt-28"
    >
      {/* Continuous powder-blue sky background with wispy clouds */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src="/images/sky-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#cbe0f7]/75 via-transparent to-[#cbe0f7]/80" />
      </div>

      {/* Polite live region announcing category switches */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {`Selected project category: ${activeFolder.label}, ${activeProjects.length} projects. ${activeFolder.description}`}
      </div>

      <div className="container-x relative z-10">
        {/* Editorial Section Eyebrow */}
        <div className="mx-auto mb-4 flex max-w-6xl items-center justify-between border-b border-[#08143F]/10 pb-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#1d4ed8]">
          <span>02 // SELECTED WORKS</span>
          <span className="text-[#354865]">WEB · DESIGN · FILM</span>
        </div>

        {/* Interactive Arc Folder Carousel Stage */}
        <div
          ref={carouselRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Project categories arc carousel"
          tabIndex={0}
          onKeyDown={onCarouselKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          style={{ touchAction: "pan-y" }}
          className="relative mx-auto flex h-[290px] max-w-5xl items-center justify-center rounded-3xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#1d4ed8] sm:h-[325px] xl:h-[385px]"
        >
          {/* Thin cobalt arc running behind the folders */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 420"
            fill="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="projects-light-arc-gradient" x1="0%" y1="100%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0" />
                <stop offset="18%" stopColor="#1d4ed8" stopOpacity="0.42" />
                <stop offset="50%" stopColor="#2563eb" stopOpacity="0.68" />
                <stop offset="82%" stopColor="#1d4ed8" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M 90 340 Q 500 28 910 340"
              stroke="url(#projects-light-arc-gradient)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>

          {/* Soft blue-gray & cobalt ground shadow beneath the selected center folder */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[62%] h-20 w-64 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(29,78,216,0.34)_0%,rgba(15,35,85,0.18)_48%,transparent_78%)] blur-xl sm:w-80"
          />

          {/* Three Layered Folder Components along the Curved Arch */}
          {projectFolders.map((folder, index) => {
            const items = getProjectsByCategory(folder.category);
            const files: FolderFile[] = items.map((p) => ({
              name: p.title,
              meta: p.tools[0] ?? statusLabel[p.status],
              image: p.thumbnail,
              href: `/projects/${p.slug}`,
            }));

            const rel = (((index - selectedIndex) % total) + total) % total;
            const isCenter = rel === 0;
            const isLeft = rel === 2;

            const targetX = isCenter
              ? 0
              : isLeft
                ? isMobile
                  ? -175
                  : isShortViewport
                    ? -320
                    : -360
                : isMobile
                  ? 175
                  : isShortViewport
                    ? 320
                    : 360;
            const targetY = isCenter ? -16 : isMobile ? 42 : 56;
            const targetRotate = isCenter ? 0 : isLeft ? -13 : 13;
            const targetScale = isCenter ? 1 : isMobile ? 0.62 : 0.72;
            const targetOpacity = isCenter ? 1 : isMobile ? 0.82 : 0.95;
            const zIndex = isCenter ? 30 : 20;

            return (
              <motion.div
                key={folder.category}
                initial={false}
                animate={{
                  x: targetX,
                  y: targetY,
                  rotate: targetRotate,
                  scale: targetScale,
                  opacity: targetOpacity,
                }}
                transition={reduce ? { duration: 0 } : CAROUSEL_SPRING}
                style={{ zIndex }}
                className="absolute flex items-center justify-center will-change-transform"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-4 left-6 right-6 h-12 rounded-full bg-[#1e3a8a]/25 blur-2xl"
                />

                <div className={cn("relative", !isCenter && "pointer-events-none")}>
                  <GlassFolder
                    label={folder.label}
                    meta={`${items.length} ${items.length === 1 ? "project" : "projects"}`}
                    tone="dark"
                    palette={folder.category as ProjectCategory}
                    art={folder.art}
                    seed={folder.seed}
                    files={files}
                    action="none"
                    width={folderWidth}
                    appear={false}
                    open={isCenter ? folderOpen : false}
                    onOpenChange={(nextOpen) => {
                      if (!isCenter) return;
                      if (nextOpen) openCategoryGallery();
                      else closeCategoryGallery();
                    }}
                    maxVisible={5}
                    onFileSelect={(file, _i, event) => {
                      if (event) {
                        event.preventDefault();
                        event.stopPropagation();
                      }
                      if (!folderOpen) {
                        openCategoryGallery();
                        return;
                      }
                      if (file.href) {
                        router.push(file.href);
                      }
                    }}
                  />
                </div>

                {!isCenter && (
                  <button
                    type="button"
                    onClick={() => selectCategory(index)}
                    aria-label={`Select ${folder.label} (${items.length} projects)`}
                    className="absolute inset-0 top-12 z-20 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8]"
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Selected Category Details & Controls Below the Carousel */}
        <div className="mx-auto mt-1 flex max-w-xl flex-col items-center text-center sm:mt-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeFolder.category}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
              className="flex flex-col items-center"
            >
              <h2
                id="projects-selected-heading"
                className="font-sans text-2xl font-bold tracking-tight text-[#08143F] sm:text-4xl"
              >
                {activeFolder.label}
              </h2>
              <p className="mt-1.5 max-w-md text-sm font-medium text-[#354865] sm:text-base">
                {activeFolder.description}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Circular Previous Arrow · 3 Clickable Position Indicators · Circular Next Arrow */}
          <div className="mt-4 flex items-center gap-6 sm:mt-5">
            <button
              type="button"
              onClick={goPrev}
              aria-label={`Previous category (${projectFolders[(selectedIndex - 1 + total) % total].label})`}
              className="inline-flex size-10 items-center justify-center rounded-full border border-[#1d4ed8]/35 bg-white/65 text-[#08143F] shadow-sm backdrop-blur-md transition-all duration-200 hover:border-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>

            <div className="flex items-center gap-3" role="group" aria-label="Category position indicators">
              {projectFolders.map((folder, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={folder.category}
                    type="button"
                    onClick={() => selectCategory(index)}
                    aria-label={`Show ${folder.label} (${getProjectsByCategory(folder.category).length} projects)`}
                    aria-current={isSelected ? "true" : undefined}
                    className="group relative flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
                  >
                    <span
                      className={cn(
                        "rounded-full transition-all duration-300",
                        isSelected
                          ? "size-2.5 bg-[#1d4ed8] shadow-[0_0_10px_rgba(29,78,216,0.65)]"
                          : "size-2 bg-[#08143F]/28 group-hover:bg-[#08143F]/55",
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label={`Next category (${projectFolders[(selectedIndex + 1) % total].label})`}
              className="inline-flex size-10 items-center justify-center rounded-full border border-[#1d4ed8]/35 bg-white/65 text-[#08143F] shadow-sm backdrop-blur-md transition-all duration-200 hover:border-[#1d4ed8] hover:bg-[#1d4ed8] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
          </div>

          {/* Open folder ↗ button */}
          <button
            type="button"
            onClick={handleToggleFolder}
            aria-expanded={showProjectsGrid}
            aria-controls="projects-category-gallery"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#1d4ed8] bg-[#1d4ed8] px-7 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(29,78,216,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1e40af] hover:shadow-[0_16px_34px_-6px_rgba(29,78,216,0.7)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8] sm:mt-5"
          >
            <span>{folderOpen ? "Close folder" : "Open folder"}</span>
            <ArrowUpRight
              aria-hidden="true"
              className={cn("size-4 transition-transform duration-200", folderOpen && "rotate-90")}
            />
          </button>

          {/* Collaborator portraits row (hidden until approved portrait photos are added) */}
          {approvedCollaboratorAvatars.length > 0 && (
            <div
              aria-label="Collaborators and clients"
              className="mt-4 flex flex-col items-center gap-1.5 sm:mt-5"
            >
              <AvatarCircles
                numPeople={VERIFIED_COLLABORATOR_OVERFLOW}
                avatarUrls={approvedCollaboratorAvatars}
              />
            </div>
          )}
        </div>

        {/* Category-Specific Curated Gallery Below the Carousel */}
        <div
          ref={galleryHeaderRef}
          id="projects-category-gallery"
          className="scroll-mt-28"
        >
          <AnimatePresence initial={false} mode="wait">
            {showProjectsGrid && (
              <motion.div
                key={activeFolder.category}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: reduce ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="mt-14 border-t border-[#08143F]/12 pt-12"
              >
                {/* Gallery Header with Category Name, Count, and "Back to folders" Control */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.24em] text-[#1d4ed8]">
                      {activeProjects.length} {activeProjects.length === 1 ? "Project" : "Projects"} ·{" "}
                      {activeFolder.label}
                    </p>
                    <h3 className="mt-1 font-sans text-2xl font-bold tracking-tight text-[#08143F] sm:text-3xl">
                      {activeFolder.label}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={closeCategoryGallery}
                    className="inline-flex items-center gap-2 rounded-full border border-[#08143F]/18 bg-white/75 px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#08143F] shadow-sm backdrop-blur-md transition-all hover:border-[#1d4ed8] hover:text-[#1d4ed8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
                  >
                    <ArrowLeft aria-hidden="true" className="size-3.5" />
                    <span>Back to folders</span>
                  </button>
                </div>

                {/* Curated Gallery Tailored to the Selected Category */}
                {activeFolder.category === "web" && <WebBrowserShowcase items={activeProjects} />}
                {activeFolder.category === "graphic" && <GraphicPosterGallery items={activeProjects} />}
                {activeFolder.category === "video" && <VideoFilmstripGallery items={activeProjects} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
