"use client";

import {
  motion,
  useTransform,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useScroll,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import GradientASCII from "@/components/ui/GradientASCII";

export interface HeroCardItem {
  id: string;
  src: string;
  title: string;
  desktopAnchorX: number;
  desktopAnchorY: number;
  desktopWidthRatio: number;
  minWidth: number;
  maxWidth: number;
  mobileAnchorX: number;
  mobileAnchorY: number;
  mobileWidthRatio: number;
  aspectRatio: string;
  rotationZ: number;
  index: number;
}

export const TUNNEL_IMAGES: HeroCardItem[] = [
  {
    id: "web-interfaces",
    src: "/images/hero-cards/web-interfaces.jpg",
    title: "WEB INTERFACES",
    desktopAnchorX: 0.34,
    desktopAnchorY: 0.08,
    desktopWidthRatio: 0.26,
    minWidth: 260,
    maxWidth: 420,
    mobileAnchorX: 0.23,
    mobileAnchorY: 0.29,
    mobileWidthRatio: 0.48,
    aspectRatio: "3 / 4.05",
    rotationZ: 6.5,
    index: 0,
  },
  {
    id: "graphic-design",
    src: "/images/hero-cards/graphic-design.jpg",
    title: "GRAPHIC DESIGN",
    desktopAnchorX: -0.35,
    desktopAnchorY: 0.23,
    desktopWidthRatio: 0.245,
    minWidth: 245,
    maxWidth: 390,
    mobileAnchorX: -0.23,
    mobileAnchorY: 0.28,
    mobileWidthRatio: 0.46,
    aspectRatio: "4 / 4.6",
    rotationZ: -7.5,
    index: 1,
  },
  {
    id: "filmmaking",
    src: "/images/hero-cards/filmmaking.jpg",
    title: "FILMMAKING",
    desktopAnchorX: 0.026,
    desktopAnchorY: -0.3,
    desktopWidthRatio: 0.2,
    minWidth: 205,
    maxWidth: 320,
    mobileAnchorX: 0.22,
    mobileAnchorY: -0.31,
    mobileWidthRatio: 0.44,
    aspectRatio: "4 / 4.35",
    rotationZ: 7.5,
    index: 2,
  },
  {
    id: "art",
    src: "/images/hero-cards/art.jpg",
    title: "ART",
    desktopAnchorX: -0.36,
    desktopAnchorY: -0.14,
    desktopWidthRatio: 0.185,
    minWidth: 190,
    maxWidth: 295,
    mobileAnchorX: -0.24,
    mobileAnchorY: -0.24,
    mobileWidthRatio: 0.42,
    aspectRatio: "4 / 4.65",
    rotationZ: 8,
    index: 3,
  },
  {
    id: "motion-graphics",
    src: "/images/hero-cards/motion-graphics.jpg",
    title: "MOTION GRAPHICS",
    desktopAnchorX: 0.24,
    desktopAnchorY: -0.27,
    desktopWidthRatio: 0.18,
    minWidth: 185,
    maxWidth: 285,
    mobileAnchorX: 0.24,
    mobileAnchorY: -0.26,
    mobileWidthRatio: 0.42,
    aspectRatio: "4 / 4.35",
    rotationZ: -6.5,
    index: 4,
  },
  {
    id: "technology",
    src: "/images/hero-cards/technology.jpg",
    title: "TECHNOLOGY",
    desktopAnchorX: 0.16,
    desktopAnchorY: 0.31,
    desktopWidthRatio: 0.18,
    minWidth: 185,
    maxWidth: 285,
    mobileAnchorX: 0.23,
    mobileAnchorY: 0.32,
    mobileWidthRatio: 0.42,
    aspectRatio: "4 / 4.35",
    rotationZ: -10,
    index: 5,
  },
  {
    id: "creative-technology",
    src: "/images/hero-cards/creative-technology.jpg",
    title: "CREATIVE TECHNOLOGY",
    desktopAnchorX: -0.22,
    desktopAnchorY: -0.27,
    desktopWidthRatio: 0.17,
    minWidth: 175,
    maxWidth: 270,
    mobileAnchorX: -0.23,
    mobileAnchorY: -0.31,
    mobileWidthRatio: 0.4,
    aspectRatio: "4 / 4.9",
    rotationZ: -8.5,
    index: 6,
  },
  {
    id: "typography",
    src: "/images/hero-cards/typography.jpg",
    title: "TYPOGRAPHY",
    desktopAnchorX: -0.17,
    desktopAnchorY: 0.31,
    desktopWidthRatio: 0.168,
    minWidth: 172,
    maxWidth: 265,
    mobileAnchorX: -0.23,
    mobileAnchorY: 0.32,
    mobileWidthRatio: 0.4,
    aspectRatio: "4 / 4.75",
    rotationZ: 8.5,
    index: 7,
  },
];

const SPRING_CONFIG = { stiffness: 60, damping: 25, mass: 0.5 };

interface StageDimensions {
  width: number;
  height: number;
  isMobile: boolean;
}

function useCameraParallax(enabled: boolean) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_CONFIG);
  const y = useSpring(rawY, SPRING_CONFIG);

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, rawX, rawY]);

  return { x, y };
}

interface TunnelCardProps {
  card: HeroCardItem;
  progress: MotionValue<number>;
  pointer: { x: MotionValue<number>; y: MotionValue<number> };
  total: number;
  stage: StageDimensions;
}

function TunnelCard({ card, progress, pointer, total, stage }: TunnelCardProps) {
  const staggerSpan = 0.55;
  const start = (card.index / total) * (1 - staggerSpan);
  const end = start + staggerSpan;

  const localProgress = useTransform(progress, [start, end], [0, 1]);
  const farZ = stage.isMobile ? -1200 : -1700;
  const nearZ = stage.isMobile ? 350 : 500;
  const z = useTransform(localProgress, [0, 1], [farZ, nearZ]);
  const opacity = useTransform(localProgress, [0, 0.18, 0.82, 0.98], [0, 1, 1, 0]);

  const cardWidth = stage.isMobile
    ? Math.max(145, Math.min(230, stage.width * card.mobileWidthRatio))
    : Math.max(card.minWidth, Math.min(card.maxWidth, stage.width * card.desktopWidthRatio));

  const anchorX = stage.isMobile ? card.mobileAnchorX : card.desktopAnchorX;
  const anchorY = stage.isMobile ? card.mobileAnchorY : card.desktopAnchorY;

  const baseX = anchorX * stage.width;
  const baseY = anchorY * stage.height;
  const panStrength = stage.isMobile ? 20 : 45;

  const transform = useTransform([z, pointer.x, pointer.y], ([currZ, px, py]) => {
    const offsetX = baseX - Number(px) * panStrength;
    const offsetY = baseY - Number(py) * panStrength;
    return `translate3d(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px), ${currZ}px) rotateZ(${card.rotationZ}deg)`;
  });

  return (
    <motion.figure
      style={{
        width: cardWidth,
        aspectRatio: card.aspectRatio,
        transform,
        opacity,
        zIndex: card.index + 1,
      }}
      className="pointer-events-auto absolute left-1/2 top-1/2 m-0 select-none will-change-transform"
    >
      <div className="group relative h-full w-full overflow-hidden rounded-[14px] bg-[#070910] shadow-[0_26px_65px_-12px_rgba(0,0,0,0.92),0_0_24px_rgba(0,0,0,0.65)] ring-1 ring-white/[0.16] transition-all duration-500 hover:shadow-[0_30px_70px_-10px_rgba(30,63,216,0.35)] hover:ring-sky-300/50 sm:rounded-[18px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={card.src}
          alt={card.title}
          draggable={false}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {/* Subtle inner top-edge specular highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22)]"
        />
        {/* Real HTML bottom caption strip */}
        <figcaption className="absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-[#05060b]/95 via-[#05060b]/80 to-transparent px-2.5 pb-2.5 pt-6 sm:px-3.5 sm:pb-3 sm:pt-8">
          <span className="whitespace-nowrap font-mono text-[7.5px] font-medium uppercase leading-none tracking-[0.14em] text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] sm:text-[9px] md:text-[10px]">
            {card.title}
          </span>
        </figcaption>
      </div>
    </motion.figure>
  );
}

interface TunnelSceneProps {
  /** 0 → 1: camera travel through the tunnel. */
  progress: MotionValue<number>;
  className?: string;
}

/** The tunnel stage. Fills its (positioned) parent; live ASCII horizon sits behind the cards and title. */
export function PerspectiveTunnelScene({ progress, className }: TunnelSceneProps) {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<StageDimensions>({
    width: 1440,
    height: 900,
    isMobile: false,
  });

  useEffect(() => {
    const updateDimensions = () =>
      setStage({
        width: window.innerWidth,
        height: window.innerHeight,
        isMobile: window.innerWidth < 768,
      });
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  const pointer = useCameraParallax(!reduce);

  const titleScale = useTransform(progress, [0, 0.5, 1], [0.7, 1, 1.35]);
  const titleOpacity = useTransform(progress, [0, 0.12, 0.85, 1], [0.25, 1, 1, 0]);
  const promptOpacity = useTransform(progress, [0, 0.12], [1, 0]);

  const handleExplore = () => {
    const homeEl = document.getElementById("home");
    if (homeEl && !reduce) {
      window.dispatchEvent(new CustomEvent("sinan:scroll-to", { detail: { id: "home" } }));
      return;
    }
    if (homeEl) {
      homeEl.scrollIntoView({ behavior: "auto" });
      return;
    }
    const heroEl = document.getElementById("hero");
    if (heroEl) {
      const targetTop = Math.max(0, heroEl.offsetTop + heroEl.offsetHeight - window.innerHeight);
      window.scrollTo({ top: targetTop, behavior: reduce ? "auto" : "smooth" });
    }
  };

  return (
    <div
      className={
        "relative inset-0 flex h-full w-full items-center justify-center overflow-hidden bg-[#04060e] text-white " +
        (className ?? "")
      }
      style={{
        perspective: stage.isMobile ? "900px" : "1200px",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Layer 1: Live WebGL2 ASCII Horizon Background */}
      <div className="absolute inset-0 z-0">
        <GradientASCII
          colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={18}
          density={0.8}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_46%_42%_at_50%_52%,rgba(4,6,14,0.82)_0%,rgba(4,6,14,0.42)_58%,transparent_100%)]"
        />
      </div>

      {/* Subtle orbital depth rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] h-[48vmin] w-[48vmin] rounded-full border border-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] h-[74vmin] w-[74vmin] rounded-full border border-dashed border-white/[0.08]"
      />

      {/* Layer 2: Center Headline, Subtitle, and Outlined EXPLORE Control */}
      <motion.div
        style={{ scale: titleScale, opacity: titleOpacity }}
        className="pointer-events-auto relative z-10 flex max-w-3xl flex-col items-center px-6 text-center select-text"
      >
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.4em] text-blue-400">SINAN.</p>
        <h1 className="font-display text-6xl uppercase leading-[0.92] tracking-tight text-white drop-shadow-[0_10px_35px_rgba(0,0,0,0.85)] sm:text-8xl md:text-9xl">
          WELCOME TO
          <br />
          MY WORLD.
        </h1>
        <p className="mt-5 max-w-[36ch] text-sm font-light text-neutral-300 sm:text-base">
          Where creativity meets technology.
        </p>
        <button
          type="button"
          onClick={handleExplore}
          data-cursor-label="Explore"
          className="mt-6 inline-flex min-h-10 items-center justify-center rounded-full border border-white/30 bg-black/35 px-7 py-2 font-mono text-[11px] uppercase tracking-[0.26em] text-white/90 backdrop-blur-sm transition-all duration-300 hover:border-sky-300/70 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
        >
          EXPLORE
        </button>
      </motion.div>

      <motion.div
        style={{ opacity: promptOpacity }}
        className="pointer-events-none absolute bottom-8 z-20 flex flex-col items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-neutral-400"
      >
        <span>Scroll to Explore</span>
        <div className="h-6 w-px bg-gradient-to-b from-blue-500 to-transparent" />
      </motion.div>

      {/* Layer 3: Tunnel Cards flying from deep Z (-1700) to near Z (+500) */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{ transformStyle: "preserve-3d" }}
      >
        {TUNNEL_IMAGES.map((card) => (
          <TunnelCard
            key={card.id}
            card={card}
            progress={progress}
            pointer={pointer}
            total={TUNNEL_IMAGES.length}
            stage={stage}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Self-contained version: a tall section with a sticky viewport. Native page
 * scroll drives the tunnel, so nothing is hijacked.
 */
export default function PerspectiveTunnelHero({ scrollLength = 300 }: { scrollLength?: number }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 30, restDelta: 0.0001 });
  const progress = reduce ? scrollYProgress : smooth;

  return (
    <section ref={ref} style={{ height: `${scrollLength}svh` }} className="relative bg-neutral-950">
      <div className="sticky top-0 h-svh overflow-hidden">
        <PerspectiveTunnelScene progress={progress} />
      </div>
    </section>
  );
}
