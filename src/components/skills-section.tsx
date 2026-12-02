"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import ExperienceTimeline from "@/components/experience-timeline";
import { Reveal } from "@/components/reveal";
import {
  TOOLKIT_CATEGORIES,
  toolkitApps,
  type ToolkitAppId,
  type ToolkitCategory,
} from "@/data/site-config";
import { cn } from "@/lib/utils";

function ToolkitIcon({ id, className = "size-11" }: { id: ToolkitAppId; className?: string }) {
  switch (id) {
    case "photoshop":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#001E36" stroke="#31A8FF" strokeOpacity="0.4" strokeWidth="1.5" />
          <text
            x="24"
            y="30.5"
            textAnchor="middle"
            fill="#31A8FF"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="19"
            letterSpacing="-0.5"
          >
            Ps
          </text>
        </svg>
      );
    case "illustrator":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#330000" stroke="#FF9A00" strokeOpacity="0.4" strokeWidth="1.5" />
          <text
            x="24"
            y="30.5"
            textAnchor="middle"
            fill="#FF9A00"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="19"
            letterSpacing="-0.5"
          >
            Ai
          </text>
        </svg>
      );
    case "canva":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <defs>
            <linearGradient id="canva-icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="52%" stopColor="#4845E8" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="11" fill="url(#canva-icon-grad)" />
          <path
            d="M28.6 31.2C27.1 32.8 25.1 33.7 22.8 33.7C18.1 33.7 14.8 30.1 14.8 24.4C14.8 18.2 18.8 14.3 23.9 14.3C26.9 14.3 29.1 15.8 29.8 18.2C30.1 19.2 29.3 20.1 28.3 20.1C27.5 20.1 27 19.6 26.6 18.8C26.1 17.7 25.1 17.1 23.7 17.1C20.5 17.1 18.2 19.9 18.2 24.3C18.2 28.3 20.2 30.8 23.3 30.8C24.9 30.8 26.3 30.1 27.4 28.9C28 28.2 29 28.3 29.4 29C29.8 29.7 29.4 30.5 28.6 31.2Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case "aftereffects":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#00005B" stroke="#9999FF" strokeOpacity="0.4" strokeWidth="1.5" />
          <text
            x="24"
            y="30.5"
            textAnchor="middle"
            fill="#9999FF"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="18.5"
            letterSpacing="-0.5"
          >
            Ae
          </text>
        </svg>
      );
    case "premiere":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#00005B" stroke="#9999FF" strokeOpacity="0.4" strokeWidth="1.5" />
          <text
            x="24"
            y="30.5"
            textAnchor="middle"
            fill="#9999FF"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="19"
            letterSpacing="-0.5"
          >
            Pr
          </text>
        </svg>
      );
    case "davinci":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#0d1526" stroke="#38bdf8" strokeOpacity="0.3" strokeWidth="1.5" />
          <circle cx="24" cy="16" r="6.2" fill="#22d3ee" fillOpacity="0.9" />
          <circle cx="17.5" cy="27.5" r="6.2" fill="#fbbf24" fillOpacity="0.9" />
          <circle cx="30.5" cy="27.5" r="6.2" fill="#f43f5e" fillOpacity="0.9" />
          <circle cx="24" cy="23.5" r="3.2" fill="#0d1526" />
        </svg>
      );
    case "vscode":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#0f172a" />
          <path
            d="M32.8 8.4L18.1 22.3L11.2 16.9C10.5 16.3 9.5 16.4 8.9 17.1L6.9 19.3C6.3 19.9 6.3 20.9 7 21.5L13.1 26.8L7 32.1C6.3 32.7 6.3 33.7 6.9 34.3L8.9 36.5C9.5 37.2 10.5 37.3 11.2 36.7L18.1 31.3L32.8 45.2C33.8 46.1 35.4 45.7 35.8 44.4L40.6 38.6C41.2 38 41.5 37.2 41.5 36.3V17.3C41.5 16.4 41.2 15.6 40.6 15L35.8 9.2C35.4 7.9 33.8 7.5 32.8 8.4ZM33.5 18.2V35.4L22.4 26.8L33.5 18.2Z"
            fill="#24A0ED"
            transform="translate(0, -2.8) scale(0.95)"
          />
        </svg>
      );
    case "html":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#E34F26" />
          <path d="M13 11H35L33 33.5L24 36.5L15 33.5L13 11Z" fill="#EF652A" />
          <text
            x="24"
            y="29.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="16"
          >
            5
          </text>
        </svg>
      );
    case "css":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#1572B6" />
          <path d="M13 11H35L33 33.5L24 36.5L15 33.5L13 11Z" fill="#33A9DC" />
          <text
            x="24"
            y="29.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="16"
          >
            3
          </text>
        </svg>
      );
    case "javascript":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#F7DF1E" />
          <text
            x="26"
            y="35"
            textAnchor="middle"
            fill="#111827"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="18.5"
            letterSpacing="-0.6"
          >
            JS
          </text>
        </svg>
      );
    case "typescript":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#3178C6" />
          <text
            x="25.5"
            y="35"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            fontWeight="800"
            fontSize="18"
            letterSpacing="-0.5"
          >
            TS
          </text>
        </svg>
      );
    case "react":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#0B162C" />
          <circle cx="24" cy="24" r="3.1" fill="#61DAFB" />
          <ellipse cx="24" cy="24" rx="14" ry="5.5" fill="none" stroke="#61DAFB" strokeWidth="1.8" />
          <ellipse
            cx="24"
            cy="24"
            rx="14"
            ry="5.5"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="1.8"
            transform="rotate(60 24 24)"
          />
          <ellipse
            cx="24"
            cy="24"
            rx="14"
            ry="5.5"
            fill="none"
            stroke="#61DAFB"
            strokeWidth="1.8"
            transform="rotate(120 24 24)"
          />
        </svg>
      );
    case "python":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#0f172a" />
          <path
            d="M23.8 10C17.8 10 18.2 12.6 18.2 12.6V15.4H24V16.4H15.4C15.4 16.4 11.5 15.9 11.5 22C11.5 28.1 14.9 27.9 14.9 27.9H17V25C17 25 16.9 21.6 20.4 21.6H26.8C26.8 21.6 29.8 21.7 29.8 18.7V13.3C29.8 13.3 30.3 10 23.8 10ZM20.6 11.9C21.3 11.9 21.8 12.4 21.8 13.1C21.8 13.8 21.3 14.3 20.6 14.3C19.9 14.3 19.4 13.8 19.4 13.1C19.4 12.4 19.9 11.9 20.6 11.9Z"
            fill="#3776AB"
          />
          <path
            d="M24.2 38C30.2 38 29.8 35.4 29.8 35.4V32.6H24V31.6H32.6C32.6 31.6 36.5 32.1 36.5 26C36.5 19.9 33.1 20.1 33.1 20.1H31V23C31 23 31.1 26.4 27.6 26.4H21.2C21.2 26.4 18.2 26.3 18.2 29.3V34.7C18.2 34.7 17.7 38 24.2 38ZM27.4 36.1C26.7 36.1 26.2 35.6 26.2 34.9C26.2 34.2 26.7 33.7 27.4 33.7C28.1 33.7 28.6 34.2 28.6 34.9C28.6 35.6 28.1 36.1 27.4 36.1Z"
            fill="#FFD43B"
          />
        </svg>
      );
    case "firebase":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#0f172a" />
          <path d="M14.2 33.8L17.9 10.6C18.1 9.6 19.4 9.4 19.9 10.3L23.7 17.4L14.2 33.8Z" fill="#FFA000" />
          <path d="M14.2 33.8L25.4 14.3C25.9 13.4 27.1 13.5 27.5 14.4L30.8 21.8L14.2 33.8Z" fill="#F57C00" />
          <path
            d="M14.2 33.8L32.6 18.6C33.3 18 34.4 18.6 34.2 19.6L36.2 33.8L25.6 39.7C24.8 40.1 23.8 40.1 23 39.7L14.2 33.8Z"
            fill="#FFCA28"
          />
        </svg>
      );
    case "antigravity":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <defs>
            <linearGradient id="agy-icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="55%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="11" fill="url(#agy-icon-grad)" />
          <path
            d="M24 11L35 33H29.6L27.2 27.8H20.8L18.4 33H13L24 11ZM24 18.2L21.9 23.4H26.1L24 18.2Z"
            fill="#FFFFFF"
          />
          <circle cx="24" cy="36.5" r="1.8" fill="#bae6fd" />
        </svg>
      );
    case "codex":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#0B0F19" stroke="#334155" strokeWidth="1.5" />
          <path
            d="M15.5 18.5L21.5 24L15.5 29.5"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line x1="24.5" y1="30" x2="33" y2="30" stroke="#f8fafc" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "claude":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#D97757" />
          <g stroke="#FFF7ED" strokeWidth="2.8" strokeLinecap="round">
            <line x1="24" y1="11" x2="24" y2="37" />
            <line x1="11" y1="24" x2="37" y2="24" />
            <line x1="14.8" y1="14.8" x2="33.2" y2="33.2" />
            <line x1="33.2" y1="14.8" x2="14.8" y2="33.2" />
            <line x1="19" y1="12" x2="29" y2="36" strokeWidth="2" />
            <line x1="12" y1="29" x2="36" y2="19" strokeWidth="2" />
          </g>
          <circle cx="24" cy="24" r="3" fill="#FFF7ED" />
        </svg>
      );
    case "chatgpt":
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <rect width="48" height="48" rx="11" fill="#10A37F" />
          <circle cx="24" cy="24" r="10.5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
          <polygon
            points="24,15 31.8,19.5 31.8,28.5 24,33 16.2,28.5 16.2,19.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={cn("shrink-0", className)} aria-hidden="true">
          <defs>
            <linearGradient id="pixverse-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="50%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="11" fill="url(#pixverse-grad)" />
          <polygon points="19,15 34,24 19,33" fill="#FFFFFF" />
        </svg>
      );
  }
}

export default function SkillsSection() {
  const reduce = !!useReducedMotion();

  const [openCategory, setOpenCategory] = useState<ToolkitCategory | null>("Development");

  const toggleCategory = (category: ToolkitCategory) => {
    setOpenCategory((curr) => (curr === category ? null : category));
  };

  const onHeaderKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const total = TOOLKIT_CATEGORIES.length;
    let nextIdx = -1;
    if (e.key === "ArrowDown") nextIdx = (idx + 1) % total;
    else if (e.key === "ArrowUp") nextIdx = (idx - 1 + total) % total;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = total - 1;

    if (nextIdx !== -1) {
      e.preventDefault();
      document.getElementById(`toolkit-row-btn-${nextIdx}`)?.focus();
    }
  };

  const confirmedCount = toolkitApps.filter((a) => a.confirmed !== false).length;

  return (
    <section
      id="skills"
      aria-labelledby="toolkit-heading"
      className="section-screen relative scroll-mt-24 overflow-x-clip bg-[#cbe0f7] pb-20 pt-24 text-[#08143F] sm:pb-24 sm:pt-28"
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#cbe0f7]/80 via-transparent to-[#cbe0f7]/85" />
      </div>

      {/* Subtle Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(8,20,63,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(8,20,63,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_75%_at_50%_50%,#000_40%,transparent_100%)]"
      />

      <div className="container-x relative z-10">
        {/* Editorial Section Eyebrow */}
        <div className="mx-auto mb-10 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-b border-[#08143F]/12 pb-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#1d4ed8]">
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#1d4ed8]" />
            {"03 // TOOLKIT & EXPERIENCE"}
          </span>
          <span className="text-[#354865]">{confirmedCount} ACTIVE WORKFLOW TOOLS</span>
        </div>

        {/* Left third: Heading ("My toolkit.") | Right two-thirds: Single Expandable List */}
        <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <Reveal>
              <p className="mb-2 font-mono text-xs font-bold uppercase tracking-[0.26em] text-[#1d4ed8]">
                THE SOFTWARE I USE
              </p>
              <h2
                id="toolkit-heading"
                className="font-sans text-[clamp(2.25rem,4.4vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#08143F]"
              >
                My toolkit.
              </h2>
            </Reveal>
            <Reveal delay={0.06}>
              <p className="mt-3 max-w-xs text-base leading-relaxed text-[#354865]">
                Development, design, motion, and AI tools behind every build. Select a category to inspect the stack.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="border-b border-[#1d4ed8]/25">
              {TOOLKIT_CATEGORIES.map((category, idx) => {
                const apps = toolkitApps.filter(
                  (app) => app.category === category && app.confirmed !== false,
                );
                const isOpen = openCategory === category;
                const btnId = `toolkit-row-btn-${idx}`;
                const panelId = `toolkit-row-panel-${idx}`;

                return (
                  <div
                    key={category}
                    className={cn(
                      "transition-colors duration-200",
                      isOpen
                        ? "border-t-2 border-t-[#1d4ed8]"
                        : "border-t border-t-[#1d4ed8]/22",
                    )}
                  >
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleCategory(category)}
                      onKeyDown={(e) => onHeaderKeyDown(e, idx)}
                      className="group flex w-full items-center justify-between gap-4 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8] sm:py-6"
                    >
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
                        <span
                          className={cn(
                            "font-sans text-xl font-bold tracking-tight transition-colors sm:text-2xl md:text-[1.75rem]",
                            isOpen
                              ? "text-[#1d4ed8]"
                              : "text-[#08143F] group-hover:text-[#1d4ed8]",
                          )}
                        >
                          {category}
                        </span>
                        <span
                          className={cn(
                            "font-mono text-xs font-semibold uppercase tracking-[0.16em] transition-colors",
                            isOpen ? "text-[#1d4ed8]" : "text-[#354865]/80",
                          )}
                        >
                          {apps.length} {apps.length === 1 ? "tool" : "tools"}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isOpen
                            ? "border-[#1d4ed8] bg-[#1d4ed8] text-white"
                            : "border-[#1d4ed8]/30 bg-transparent text-[#08143F] group-hover:border-[#1d4ed8] group-hover:text-[#1d4ed8]",
                        )}
                      >
                        {isOpen ? <Minus className="size-4" /> : <Plus className="size-4" />}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={btnId}
                          initial={reduce ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={
                            reduce
                              ? { duration: 0 }
                              : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                          }
                          className="overflow-hidden"
                        >
                          <ul className="divide-y divide-[#1d4ed8]/15 border-t border-[#1d4ed8]/15 pb-4">
                            {apps.map((app) => (
                              <li
                                key={app.id}
                                className="flex items-start gap-3.5 py-3.5 sm:items-center sm:gap-4"
                              >
                                <ToolkitIcon id={app.id} className="mt-0.5 size-7 shrink-0 sm:mt-0 sm:size-8" />
                                <div className="min-w-0 flex-1 sm:flex sm:flex-wrap sm:items-baseline sm:gap-x-2">
                                  <span className="font-sans text-sm font-bold text-[#08143F] sm:text-base">
                                    {app.name}
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className="hidden text-[#1d4ed8]/60 sm:inline"
                                  >
                                    —
                                  </span>
                                  <p className="mt-0.5 text-sm leading-relaxed text-[#243654] sm:mt-0">
                                    {app.description}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 6. Brief Experience Section Below the Toolkit ("Experience through making.") */}
        <ExperienceTimeline />
      </div>
    </section>
  );
}
