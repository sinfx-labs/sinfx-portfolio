"use client";

import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect } from "react";
import { siteConfig } from "@/data/site-config";
import { Icon } from "@/components/icons";

export interface LandingMotion {
  wordOpacity: MotionValue<number>;
  wordScale: MotionValue<number>;
  portraitOpacity: MotionValue<number>;
  portraitScale: MotionValue<number>;
  portraitY: MotionValue<number>;
  infoOpacity: MotionValue<number>;
}

/**
 * The editorial sky landing screen:
 * soft blue sky with wispy clouds, giant translucent `SINAN` lettering BEHIND
 * the centred headphone portrait, interactive 3-layer pointer parallax, and
 * crisp dark-ink supporting copy. Sized cleanly inside a single 100vh/100svh viewport.
 */
export default function LandingPortrait({
  m,
  skyOpacity,
}: {
  m: LandingMotion;
  skyOpacity?: MotionValue<number>;
}) {
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 70, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 70, damping: 24 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, rawX, rawY]);

  const skyX = useTransform(smoothX, [-1, 1], [14, -14]);
  const skyY = useTransform(smoothY, [-1, 1], [10, -10]);
  const wordX = useTransform(smoothX, [-1, 1], [-16, 16]);
  const wordY = useTransform(smoothY, [-1, 1], [-8, 8]);
  const personX = useTransform(smoothX, [-1, 1], [18, -18]);

  return (
    <div className="hero-viewport hero-mobile-stage relative w-full overflow-hidden text-[#141821]">
      {/* Layer 1: Seamless blue sky + clouds background */}
      <motion.div
        aria-hidden="true"
        style={{
          opacity: skyOpacity ?? m.wordOpacity,
          x: skyX,
          y: skyY,
          scale: 1.04,
        }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/sky-bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      {/* Layer 2: Oversized translucent SINAN lettering, behind the portrait */}
      <motion.div
        aria-hidden="true"
        style={{
          opacity: m.wordOpacity,
          scale: m.wordScale,
          x: wordX,
          y: wordY,
        }}
        className="hero-wordmark-layer pointer-events-none absolute inset-0 z-[1] flex justify-center md:items-center md:pb-[8svh]"
      >
        <span className="hero-wordmark-text select-none whitespace-nowrap font-display leading-none tracking-tight text-[#9cb7d8]/80 md:text-[min(43vw,66svh)]">
          {siteConfig.displayName}
        </span>
      </motion.div>

      {/* Layer 3: Cutout headphone portrait anchored at the bottom, in front of wordmark */}
      <motion.div
        style={{
          opacity: m.portraitOpacity,
          scale: m.portraitScale,
          y: m.portraitY,
          x: personX,
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] flex origin-bottom justify-center"
      >
        <Image
          src="/images/portrait.png"
          alt={`Portrait of ${siteConfig.name}`}
          width={1200}
          height={1220}
          priority
          sizes="(max-width: 768px) 94vw, 650px"
          className="h-[66svh] w-auto max-w-[94vw] object-contain object-bottom drop-shadow-[0_18px_40px_rgba(14,30,62,0.18)] sm:h-[74svh]"
        />
      </motion.div>

      {/* Layer 4: Supporting editorial copy & Scroll CTA */}
      <motion.div style={{ opacity: m.infoOpacity }} className="pointer-events-none absolute inset-0 z-[3]">
        {/* Mobile tagline: centered horizontally & vertically between navbar and SINAN wordmark */}
        <div className="hero-mobile-tagline-band pointer-events-none absolute inset-x-0 flex items-center justify-center md:hidden">
          <div className="mx-auto w-full max-w-6xl px-4 text-center sm:px-6">
            <p className="font-display text-[clamp(1.75rem,8.25vw,2.35rem)] leading-[1.06] tracking-[0.01em] text-[#08143F]">
              Building ideas into
              <br />
              digital experiences.
            </p>
          </div>
        </div>

        {/* Desktop editorial tagline & location */}
        <div className="container-x absolute inset-x-0 top-1/2 hidden -translate-y-1/2 justify-between md:flex">
          <p className="max-w-[13ch] font-display text-3xl uppercase leading-[1.03] tracking-wide text-[#141821] lg:text-[2.5rem]">
            Building Ideas Into Digital Experiences.
          </p>
          <p className="self-end text-right text-[11px] font-semibold uppercase tracking-[0.25em] text-[#141821]/85">
            {siteConfig.location}
          </p>
        </div>

        {/* Bottom role label & Scroll to Explore CTA (hidden on mobile so portrait is unobstructed) */}
        <div className="container-x absolute inset-x-0 bottom-8 hidden items-end justify-between gap-6 md:flex">
          <p className="max-w-[16rem] text-[11px] font-semibold uppercase leading-relaxed tracking-[0.22em] text-[#141821]/85">
            {siteConfig.heroRoles}
          </p>
          <a
            href="#about"
            data-cursor-label="Scroll Down"
            className="pointer-events-auto group flex shrink-0 flex-col items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#141821] transition-colors hover:text-[var(--accent)]"
          >
            <span>Scroll to Explore</span>
            <span className="relative block h-8 w-px overflow-hidden bg-[#141821]/30" aria-hidden="true">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollline_1.8s_ease-in-out_infinite] bg-[#141821] group-hover:bg-[var(--accent)]" />
            </span>
            <Icon name="arrowDown" className="size-3 transition-transform group-hover:translate-y-0.5" />
          </a>
        </div>
      </motion.div>

      <style>{`
        @keyframes scrollline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(200%); }
        }
        @media (max-width: 767px) {
          .hero-mobile-stage {
            --hero-portrait-h: min(66svh, 95.57vw);
            --hero-crown-bottom: calc(var(--hero-portrait-h) * 0.928);
            --hero-word-size: min(42vw, 26svh);
            --hero-word-bottom: calc(var(--hero-crown-bottom) - var(--hero-word-size) * 0.305);
            --hero-word-top-from-bottom: calc(var(--hero-word-bottom) + var(--hero-word-size) * 0.92);
          }
          .hero-wordmark-layer {
            align-items: flex-end;
            padding-bottom: var(--hero-word-bottom);
          }
          .hero-wordmark-text {
            font-size: var(--hero-word-size);
          }
          .hero-mobile-tagline-band {
            top: 68px;
            bottom: var(--hero-word-top-from-bottom);
          }
        }
        @media (min-width: 640px) and (max-width: 767px) {
          .hero-mobile-stage {
            --hero-portrait-h: min(74svh, 95.57vw);
          }
          .hero-mobile-tagline-band {
            top: 84px;
          }
        }
      `}</style>
    </div>
  );
}
