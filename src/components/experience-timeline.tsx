"use client";

import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { experienceInPractice } from "@/data/site-config";
import { cn } from "@/lib/utils";

interface TrackMetrics {
  topY: number;
  trackX: number;
  totalHeight: number;
  markerOffsets: number[];
}

export default function ExperienceTimeline() {
  const reduce = !!useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const markerRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [metrics, setMetrics] = useState<TrackMetrics>({
    topY: 16,
    trackX: 8,
    totalHeight: 0,
    markerOffsets: [],
  });
  const [filledPx, setFilledPx] = useState<number>(0);

  const measureAndSync = useCallback(() => {
    const listEl = listRef.current;
    if (!listEl) return;

    const listRect = listEl.getBoundingClientRect();
    const centersY: number[] = [];
    let firstCenterX = 8;

    experienceInPractice.forEach((_, idx) => {
      const m = markerRefs.current[idx];
      if (!m) return;
      const r = m.getBoundingClientRect();
      const cy = r.top - listRect.top + r.height / 2;
      if (idx === 0) {
        firstCenterX = r.left - listRect.left + r.width / 2;
      }
      centersY.push(cy);
    });

    if (centersY.length === 0) return;

    const firstY = centersY[0];
    const lastY = centersY[centersY.length - 1];
    const totalHeight = Math.max(0, lastY - firstY);
    const markerOffsets = centersY.map((cy) => Math.max(0, cy - firstY));

    setMetrics({
      topY: firstY,
      trackX: firstCenterX,
      totalHeight,
      markerOffsets,
    });

    if (reduce) {
      setFilledPx(totalHeight);
      return;
    }

    const firstEl = markerRefs.current[0];
    if (!firstEl) return;
    const firstRect = firstEl.getBoundingClientRect();
    const firstViewportY = firstRect.top + firstRect.height / 2;
    const triggerViewportY = window.innerHeight * 0.66;
    const rawFill = triggerViewportY - firstViewportY;
    const clampedFill = Math.max(0, Math.min(totalHeight, rawFill));
    setFilledPx(clampedFill);
  }, [reduce]);

  useEffect(() => {
    let rafId = 0;

    const scheduleSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        measureAndSync();
      });
    };

    measureAndSync();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleSync)
        : null;

    if (ro && listRef.current) {
      ro.observe(listRef.current);
      if (listRef.current.parentElement) {
        ro.observe(listRef.current.parentElement);
      }
      const skillsSection = document.getElementById("skills");
      if (skillsSection) ro.observe(skillsSection);
    }

    document.fonts?.ready?.then(scheduleSync).catch(() => {});

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      ro?.disconnect();
    };
  }, [measureAndSync]);

  const effectiveFill = reduce ? metrics.totalHeight : filledPx;

  return (
    <div
      id="experience"
      aria-labelledby="experience-through-making-heading"
      className="mx-auto mt-20 max-w-6xl scroll-mt-24 border-t border-[#08143F]/12 pt-14 sm:mt-24 sm:pt-16"
    >
      <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left column (desktop): Heading + concise description; above timeline on mobile */}
        <div className="lg:col-span-4 lg:sticky lg:top-28">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.24em] text-[#1d4ed8]">
            PRACTICAL TRACK RECORD
          </span>
          <h3
            id="experience-through-making-heading"
            className="mt-2 font-sans text-3xl font-bold leading-[1.08] tracking-tight text-[#08143F] sm:text-4xl"
          >
            Experience through making.
          </h3>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#354865] sm:text-base">
            Three areas where design, filmmaking, and web development come together in practice.
          </p>
        </div>

        {/* Right column: Vertical timeline anchored precisely from first marker to final marker */}
        <div className="lg:col-span-8">
          <ol
            ref={listRef}
            className="relative space-y-10 sm:space-y-14"
          >
            {/* Background thin track & growing cobalt-blue progress line */}
            {metrics.totalHeight > 0 && (
              <div
                aria-hidden="true"
                style={{
                  left: metrics.trackX - 1,
                  top: metrics.topY,
                  height: metrics.totalHeight,
                }}
                className="pointer-events-none absolute w-[2px] rounded-full bg-[#08143F]/15"
              >
                <div
                  style={{ height: effectiveFill }}
                  className="w-full origin-top rounded-full bg-[#1d4ed8]"
                />
              </div>
            )}

            {experienceInPractice.map((entry, idx) => {
              const offset = metrics.markerOffsets[idx] ?? Number.POSITIVE_INFINITY;
              const isActivated =
                reduce || (metrics.totalHeight > 0 && effectiveFill >= offset - 3);

              return (
                <li
                  key={entry.title}
                  className="relative flex items-start gap-5 sm:gap-7"
                >
                  {/* Real Marker Node */}
                  <span
                    ref={(el) => {
                      markerRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className={cn(
                      "relative z-10 mt-7 flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200",
                      isActivated
                        ? "border-[#1d4ed8] bg-[#1d4ed8] shadow-[0_0_0_4px_rgba(29,78,216,0.2)]"
                        : "border-[#08143F]/28 bg-[#dcebfa]",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full transition-colors duration-200",
                        isActivated ? "bg-white" : "bg-[#08143F]/30",
                      )}
                    />
                  </span>

                  {/* Frosted Experience Card matching the blue portfolio aesthetic */}
                  <div
                    className={cn(
                      "group relative flex-1 overflow-hidden rounded-3xl border border-white/85 bg-white/75 p-6 backdrop-blur-xl transition-all duration-300 sm:p-7",
                      isActivated
                        ? "border-l-4 border-l-[#1d4ed8] bg-white/90 shadow-[0_22px_55px_-16px_rgba(29,78,216,0.22)]"
                        : "border-l-4 border-l-white/85 shadow-[0_18px_45px_-16px_rgba(8,20,63,0.12)]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-3 select-none font-display text-6xl text-[#1d4ed8]/[0.07]"
                    >
                      0{idx + 1}
                    </span>

                    <span
                      className={cn(
                        "font-mono text-[10px] font-bold uppercase tracking-[0.22em] transition-colors",
                        isActivated ? "text-[#1d4ed8]" : "text-[#354865]",
                      )}
                    >
                      {entry.eyebrow ?? `0${idx + 1} // APPLIED WORK`}
                    </span>

                    <h4
                      className={cn(
                        "mt-2 font-sans text-xl font-bold tracking-tight transition-colors sm:text-2xl",
                        isActivated ? "text-[#1d4ed8]" : "text-[#08143F]",
                      )}
                    >
                      {entry.title}
                    </h4>

                    <p className="mt-3 text-sm leading-relaxed text-[#354865] sm:text-base">
                      {entry.description}
                    </p>

                    {(() => {
                      const links =
                        entry.projectLinks ??
                        (entry.projectHref
                          ? [{ href: entry.projectHref, label: entry.projectLabel ?? "View project" }]
                          : []);
                      if (!links.length) return null;
                      return (
                        <div className="mt-5 flex flex-wrap items-center gap-2.5">
                          {links.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#1d4ed8]/25 bg-[#1d4ed8]/10 px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#1d4ed8] transition-colors hover:bg-[#1d4ed8] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
                            >
                              <span>{link.label}</span>
                              <ArrowUpRight aria-hidden="true" className="size-3.5" />
                            </Link>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
