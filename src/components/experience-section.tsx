"use client";

import { useState } from "react";
import { Reveal, SectionHeading } from "@/components/reveal";
import { experience } from "@/data/site-config";
import { cn } from "@/lib/utils";

export default function ExperienceSection() {
  const [activeIdx, setActiveIdx] = useState<number>(0);

  return (
    <section
      id="experience"
      className="relative scroll-mt-16 overflow-hidden bg-[linear-gradient(180deg,#d8e9fa_0%,#e5f0fc_50%,#cee2f8_100%)] py-28 sm:py-36"
    >
      <div className="container-x relative">
        <SectionHeading
          index="04"
          eyebrow="Experience & Leadership"
          title="Beyond the Screen."
          subtitle="Leadership, collaboration and creative responsibility outside of code."
        />

        <ol className="relative mt-16 border-l-2 border-[#0f1626]/15 pl-6 sm:pl-10">
          {experience.map((e, i) => {
            const active = activeIdx === i;
            return (
              <li key={e.title} className="relative pb-8 last:pb-0">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -left-[2.05rem] top-8 size-3.5 rounded-full border-2 transition-all duration-300 sm:-left-[3.05rem]",
                    active
                      ? "scale-125 border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_0_6px_rgba(29,92,255,0.2)]"
                      : "border-[var(--accent)] bg-[#e1eefb]",
                  )}
                />
                <Reveal delay={0.05 * i}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveIdx(i)}
                    onMouseEnter={() => setActiveIdx(i)}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter" || ev.key === " ") {
                        ev.preventDefault();
                        setActiveIdx(i);
                      }
                    }}
                    className={cn(
                      "cursor-pointer rounded-3xl border p-6 transition-all duration-300 backdrop-blur-xl sm:p-8",
                      active
                        ? "-translate-y-1 border-[var(--accent)]/50 bg-white/90 shadow-[0_24px_55px_-16px_rgba(29,92,255,0.22)]"
                        : "border-white/70 bg-white/60 hover:bg-white/80",
                    )}
                  >
                    <p className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--accent)]">
                      {String(i + 1).padStart(2, "0")}
                      {e.period ? ` · ${e.period}` : ""}
                      {e.organisation ? ` · ${e.organisation}` : ""}
                    </p>
                    <h3 className="mt-2 font-display text-3xl uppercase tracking-tight text-[#0f1626] sm:text-4xl">
                      {e.title}
                    </h3>
                    <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#354660] sm:text-lg">
                      {e.description}
                    </p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
