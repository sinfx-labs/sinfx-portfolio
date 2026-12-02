"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/reveal";
import { ElasticLettering } from "@/components/ui/elastic-lettering";
import Lanyard from "@/components/ui/lanyard";
import { cn } from "@/lib/utils";

const TICKER_ITEMS = [
  "CREATIVE DEVELOPMENT",
  "VISUAL IDENTITY",
  "WEB INTERFACES",
  "FILMMAKING & EDITING",
  "MOTION GRAPHICS",
  "AI EXPLORATION",
  "CYBERSECURITY",
] as const;

const LEFT_INTERESTS = [
  {
    code: "01",
    title: "Web",
    label: "Development",
    detail: "Next.js, React & interactive web architectures",
  },
  {
    code: "02",
    title: "Design",
    label: "Visual identity",
    detail: "Posters, brand systems & editorial typography",
  },
  {
    code: "03",
    title: "Film",
    label: "Video editing",
    detail: "Cinematic pacing, color grading & event reels",
  },
] as const;

const RIGHT_INTERESTS = [
  {
    code: "04",
    title: "AI",
    label: "Exploration",
    detail: "AI-augmented workflows & creative tooling",
  },
  {
    code: "05",
    title: "Security",
    label: "Cybersecurity",
    detail: "Resilient web systems & defensive thinking",
  },
  {
    code: "06",
    title: "Business",
    label: "Entrepreneurship",
    detail: "Shaping rough concepts into real digital products",
  },
] as const;

const WORK_PROCESS = [
  {
    step: "01",
    phase: "Discovery & Direction",
    title: "Explore",
    description: "Understand the idea and its purpose.",
    deliverable: "Concept · Visual Direction · Architecture",
  },
  {
    step: "02",
    phase: "Design & Engineering",
    title: "Create",
    description: "Bring the concept to life.",
    deliverable: "Interface · Motion · Production Code",
  },
  {
    step: "03",
    phase: "Polish & Launch",
    title: "Refine",
    description: "Test the details and improve.",
    deliverable: "Performance · Accessibility · Delivery",
  },
] as const;

export default function AboutSection() {
  const [activeDiscipline, setActiveDiscipline] = useState<string>("Web");
  const [activeProcess, setActiveProcess] = useState<number>(0);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="section-screen relative scroll-mt-24 overflow-hidden bg-[#cbe0f7] pb-20 pt-24 text-[#08143F] sm:pb-28 sm:pt-28"
    >
      {/* Continuous homepage sky background asset */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src="/images/sky-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#c6def7]/70 via-transparent to-[#cbe0f7]/85" />
      </div>

      {/* Subtle Architectural Grid Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(8,20,63,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(8,20,63,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_75%_at_50%_50%,#000_40%,transparent_100%)]"
      />

      {/* Kinetic Discipline Marquee Ribbon */}
      <div
        aria-hidden="true"
        className="relative z-10 mb-8 overflow-hidden border-y border-white/75 bg-white/45 py-2.5 backdrop-blur-xl sm:mb-12 sm:py-3"
      >
        <div className="flex w-max animate-[aboutmarquee_28s_linear_infinite] items-center gap-8">
          {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-8 font-mono text-[11px] font-bold uppercase tracking-[0.26em] text-[#08143F]/80"
            >
              <span>{item}</span>
              <span className="size-1.5 rounded-full bg-[#1d4ed8]" />
            </span>
          ))}
        </div>
        <style>{`@keyframes aboutmarquee{0%{transform:translateX(0)}100%{transform:translateX(-33.333%)}}`}</style>
      </div>

      <div className="container-x relative z-10">
        {/* Architectural Section Bar */}
        <Reveal>
          <div className="mx-auto mb-6 flex max-w-[1340px] flex-wrap items-center justify-between gap-4 border-b border-[#08143F]/12 pb-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#1d4ed8]">
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full bg-[#1d4ed8]" />
              01 // IDENTITY &amp; CRAFT
            </span>
            <span className="text-[#354865]">MULTIDISCIPLINARY CREATIVE DEVELOPER</span>
          </div>
        </Reveal>

        {/* 1. Wide 2-Line Desktop Headline with Elastic Lettering */}
        <Reveal className="mx-auto max-w-[1340px] py-2">
          <ElasticLettering
            id="about-heading"
            text="I’m Muhammed Sinan. Creative developer and designer."
            desktopLines={[
              "I’m Muhammed Sinan.",
              "Creative developer and designer.",
            ]}
            as="h2"
            fontSize="clamp(2.1rem, 4.4vw, 4.75rem)"
            fontWeight={700}
            letterSpacing="-0.035em"
            lineHeight={1.08}
            align="center"
            color="#08143F"
            tensionColor="#245BFF"
            tensionTint={0.65}
            tension={0.6}
            stiffness={1.2}
            bounce={0.5}
            reach={3}
            squash={0.35}
            tilt={0.3}
            lift={0.25}
            throwable={true}
            pluckOnClick={true}
            pluckStrength={0.8}
            hint={true}
            interactive={true}
            className="mx-auto w-full font-sans"
          />
        </Reveal>

        {/* 2. Three-Column Studio Stage: Left Bento Disciplines · 3D Hanging Lanyard · Right Bento Disciplines */}
        <div className="mx-auto mt-8 max-w-6xl sm:mt-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_minmax(280px,330px)_1fr] lg:gap-10">
            {/* Left column (desktop) */}
            <ul
              aria-label="Creative and technical disciplines"
              className="hidden flex-col justify-between gap-4 lg:flex"
            >
              {LEFT_INTERESTS.map((item, i) => {
                const isActive = activeDiscipline === item.title;
                return (
                  <li key={item.title}>
                    <Reveal delay={0.05 * (i + 1)}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveDiscipline(item.title)}
                        onClick={() => setActiveDiscipline(item.title)}
                        className={cn(
                          "group relative flex w-full flex-col overflow-hidden rounded-3xl border p-5 text-left transition-all duration-300 backdrop-blur-xl",
                          isActive
                            ? "-translate-y-1 border-[#1d4ed8] bg-white/92 shadow-[0_24px_50px_-14px_rgba(29,78,216,0.28)]"
                            : "border-white/80 bg-white/60 hover:-translate-y-0.5 hover:border-white hover:bg-white/85",
                        )}
                      >
                        {/* Oversized background numeral */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-2 -top-3 select-none font-display text-6xl text-[#1d4ed8]/[0.07] transition-transform duration-300 group-hover:scale-110"
                        >
                          {item.code}
                        </span>

                        <div className="flex w-full items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1d4ed8]/20 bg-[#1d4ed8]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8]">
                            {`${item.code} // ${item.label}`}
                          </span>
                          <span
                            className={cn(
                              "size-2 rounded-full transition-all",
                              isActive
                                ? "scale-125 bg-[#1d4ed8] shadow-[0_0_8px_#1d4ed8]"
                                : "bg-[#08143F]/20 group-hover:bg-[#1d4ed8]",
                            )}
                          />
                        </div>
                        <p className="mt-3 font-sans text-2xl font-bold leading-tight tracking-tight text-[#08143F] xl:text-[1.7rem]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#354865] sm:text-sm">
                          {item.detail}
                        </p>
                      </button>
                    </Reveal>
                  </li>
                );
              })}
            </ul>

            {/* Center: Hanging 3D Identity Lanyard inside Frosted Studio Pedestal */}
            <Reveal delay={0.08}>
              <div className="relative mx-auto flex flex-col items-center rounded-[2.5rem] border border-white/80 bg-white/40 px-4 pb-6 pt-2 shadow-[0_28px_70px_-20px_rgba(8,20,63,0.14)] backdrop-blur-xl">
                <Lanyard
                  frontImage="/card-front.png"
                  portraitImage="/images/id-card-portrait.png"
                  backImage="/card-back.png"
                  strapImage="/band.png"
                  imageFit="cover"
                  cardColor="#ffffff"
                  orientation="portrait"
                  finish="glossy"
                  cornerRadius={0.3}
                  size={0.56}
                  anchor="center"
                  strapLength={0.45}
                  strapColor="#111111"
                  strapWidth={0.65}
                  metal="silver"
                  gravity={1}
                  damping={0.5}
                  elasticity={0.5}
                  breeze={0.5}
                  interactive
                  intro
                />
              </div>
            </Reveal>

            {/* Right column (desktop) */}
            <ul
              aria-label="Exploration and business disciplines"
              className="hidden flex-col justify-between gap-4 lg:flex"
            >
              {RIGHT_INTERESTS.map((item, i) => {
                const isActive = activeDiscipline === item.title;
                return (
                  <li key={item.title}>
                    <Reveal delay={0.05 * (i + 1)}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveDiscipline(item.title)}
                        onClick={() => setActiveDiscipline(item.title)}
                        className={cn(
                          "group relative flex w-full flex-col items-end overflow-hidden rounded-3xl border p-5 text-right transition-all duration-300 backdrop-blur-xl",
                          isActive
                            ? "-translate-y-1 border-[#1d4ed8] bg-white/92 shadow-[0_24px_50px_-14px_rgba(29,78,216,0.28)]"
                            : "border-white/80 bg-white/60 hover:-translate-y-0.5 hover:border-white hover:bg-white/85",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-2 -top-3 select-none font-display text-6xl text-[#1d4ed8]/[0.07] transition-transform duration-300 group-hover:scale-110"
                        >
                          {item.code}
                        </span>

                        <div className="flex w-full items-center justify-between">
                          <span
                            className={cn(
                              "size-2 rounded-full transition-all",
                              isActive
                                ? "scale-125 bg-[#1d4ed8] shadow-[0_0_8px_#1d4ed8]"
                                : "bg-[#08143F]/20 group-hover:bg-[#1d4ed8]",
                            )}
                          />
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1d4ed8]/20 bg-[#1d4ed8]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8]">
                            {`${item.code} // ${item.label}`}
                          </span>
                        </div>
                        <p className="mt-3 font-sans text-2xl font-bold leading-tight tracking-tight text-[#08143F] xl:text-[1.7rem]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#354865] sm:text-sm">
                          {item.detail}
                        </p>
                      </button>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Mobile & Tablet 2-Column Interests Grid */}
          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 lg:hidden">
            {[...LEFT_INTERESTS, ...RIGHT_INTERESTS].map((item, i) => (
              <Reveal key={item.title} delay={0.04 * i}>
                <div className="rounded-2xl border border-white/85 bg-white/70 p-4 shadow-sm backdrop-blur-xl">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1d4ed8]">
                    {`${item.code} // ${item.label}`}
                  </span>
                  <p className="mt-1.5 font-sans text-xl font-bold leading-tight tracking-tight text-[#08143F] sm:text-2xl">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#354865]">{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 3. Editorial Biography & Studio Metrics Bento Card */}
        <Reveal delay={0.12}>
          <div className="mx-auto mt-14 max-w-5xl overflow-hidden rounded-[2rem] border border-white/85 bg-white/75 p-7 shadow-[0_24px_60px_-18px_rgba(8,20,63,0.14)] backdrop-blur-2xl sm:mt-16 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#1d4ed8]/25 bg-[#1d4ed8]/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1d4ed8]">
                  <Sparkles aria-hidden="true" className="size-3" />
                  <span>STATEMENT</span>
                </div>
                <p className="mt-4 font-sans text-xl font-semibold leading-relaxed tracking-tight text-[#08143F] sm:text-2xl">
                  I&rsquo;m a creative developer from Kerala. I build websites, design posters and edit films. I love
                  turning a rough idea into something people can use, watch and share.
                </p>
              </div>

              <div className="flex flex-col justify-between gap-4 border-t border-[#08143F]/10 pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#354865]">
                    PRIMARY FOCUS
                  </p>
                  <p className="mt-1 font-sans text-base font-bold text-[#08143F]">
                    Web · Visual Identity · Motion
                  </p>
                </div>
                <Link
                  href="/#projects"
                  className="inline-flex w-fit items-center gap-2 rounded-full bg-[#1d4ed8] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_-6px_rgba(29,78,216,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#1e40af]"
                >
                  <span>Explore Selected Works</span>
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 4. Interactive Work Process Pipeline */}
        <div className="mx-auto mt-16 max-w-5xl sm:mt-20">
          <Reveal delay={0.14}>
            <div className="flex flex-col items-center text-center">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.24em] text-[#1d4ed8]">
                METHODOLOGY
              </span>
              <h3 className="mt-2 font-sans text-3xl font-bold tracking-tight text-[#08143F] sm:text-4xl">
                Work Process
              </h3>
            </div>
          </Reveal>

          <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WORK_PROCESS.map((step, i) => {
              const active = activeProcess === i;
              return (
                <li key={step.title}>
                  <Reveal delay={0.07 * (i + 1)} className="h-full">
                    <div
                      onMouseEnter={() => setActiveProcess(i)}
                      onClick={() => setActiveProcess(i)}
                      className={cn(
                        "group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-t-4 p-7 transition-all duration-300 backdrop-blur-xl",
                        active
                          ? "-translate-y-1.5 border-white/95 border-t-[#1d4ed8] bg-white/92 shadow-[0_24px_55px_-16px_rgba(29,78,216,0.25)]"
                          : "border-white/80 border-t-[#1d4ed8]/60 bg-white/60 hover:-translate-y-0.5 hover:bg-white/85",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-4 top-3 select-none font-display text-6xl text-[#1d4ed8]/[0.08]"
                      >
                        {step.step}
                      </span>

                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1d4ed8]">
                          {`${step.step} // ${step.phase}`}
                        </span>
                        <h4 className="mt-2 font-sans text-2xl font-bold tracking-tight text-[#08143F]">
                          {step.title}
                        </h4>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#354865] sm:text-base">
                          {step.description}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-[#08143F]/10 pt-3.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#354865]">
                        {step.deliverable}
                      </div>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
