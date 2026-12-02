"use client";

import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { RotateCw } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface LanyardProps {
  frontImage?: string;
  portraitImage?: string;
  backImage?: string;
  strapImage?: string;
  imageFit?: "cover" | "contain";
  cardColor?: string;
  orientation?: "portrait" | "landscape";
  finish?: "glossy" | "matte";
  cornerRadius?: number;
  size?: number;
  anchor?: "left" | "center" | "right";
  strapLength?: number;
  strapColor?: string;
  strapWidth?: number;
  metal?: "silver" | "dark" | "gold";
  gravity?: number;
  damping?: number;
  elasticity?: number;
  breeze?: number;
  interactive?: boolean;
  intro?: boolean;
  className?: string;
}

export default function Lanyard({
  frontImage = "/card-front.png",
  portraitImage,
  backImage = "/card-back.png",
  strapImage = "/band.png",
  imageFit = "cover",
  cardColor = "#ffffff",
  orientation = "portrait",
  finish = "glossy",
  cornerRadius = 0.3,
  size = 0.6,
  anchor = "center",
  strapLength = 0.5,
  strapColor = "#111111",
  strapWidth = 0.65,
  metal = "silver",
  gravity = 1,
  damping = 0.5,
  elasticity = 0.5,
  breeze = 0.5,
  interactive = true,
  intro = true,
  className,
}: LanyardProps) {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [interacted, setInteracted] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [inView, setInView] = useState(true);

  // Derived physical dimensions
  const baseCardWidth = Math.round(280 * (size / 0.6)); // ~280px at size=0.6
  const aspectRatio = orientation === "portrait" ? 0.7 : 1.42;
  const baseCardHeight = Math.round(baseCardWidth / aspectRatio);
  const strapHeightPx = Math.round(108 * (strapLength / 0.5));
  const strapWidthPx = Math.round(36 * (strapWidth / 0.65));
  const radiusPx = Math.round(cornerRadius * 72); // ~22px at 0.3

  // Spring physics parameters scaled by gravity, damping, elasticity
  const springStiffness = Math.round(150 * Math.max(0.4, gravity) * (0.65 + elasticity * 0.7));
  const springDamping = Math.round(14 + damping * 16);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(intro && !reduce ? -36 : 0);
  const rawYaw = useMotionValue(0);
  const rawPitch = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: springStiffness, damping: springDamping, mass: 0.9 });
  const y = useSpring(rawY, { stiffness: springStiffness, damping: springDamping, mass: 0.9 });
  const rotateY = useSpring(rawYaw, { stiffness: 120, damping: 18, mass: 0.85 });
  const rotateX = useSpring(rawPitch, { stiffness: 160, damping: 20 });

  // Pendulum swing angle from horizontal displacement
  const swingZ = useTransform(x, [-150, 150], [15, -15]);
  const strapAngle = useTransform(x, [-150, 150], [-16, 16]);
  const strapScaleY = useTransform(y, [-40, 120], [0.86, 1.32]);

  // Glare position on glossy card surface
  const glareX = useTransform(rotateY, [-180, 0, 180], ["85%", "35%", "15%"]);
  const glareY = useTransform(rotateX, [-20, 20], ["15%", "65%"]);
  const glareBackground = useTransform(
    [glareX, glareY],
    ([gx, gy]) =>
      `radial-gradient(circle 190px at ${gx} ${gy}, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.08) 45%, transparent 75%)`,
  );

  const dragState = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    baseYaw: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    baseYaw: 0,
    moved: false,
  });

  // Settle intro drop
  useEffect(() => {
    if (intro && !reduce) {
      const t = window.setTimeout(() => rawY.set(0), 120);
      return () => window.clearTimeout(t);
    } else {
      rawY.set(0);
    }
  }, [intro, reduce, rawY]);

  // Pause offscreen ambient breeze
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Gentle ambient breeze when idle & visible
  useEffect(() => {
    if (reduce || !inView || breeze <= 0) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      if (!dragState.current.active) {
        const elapsed = (now - start) / 1000;
        const swayX = Math.sin(elapsed * 1.35) * 4.5 * breeze;
        const swayYaw = (flipped ? 180 : 0) + Math.cos(elapsed * 0.95) * 4 * breeze;
        rawX.set(swayX);
        rawYaw.set(swayYaw);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduce, inView, breeze, flipped, rawX, rawYaw]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || reduce) return;
    if (e.pointerType === "touch") {
      setInteracted(true);
      const nextFlip = !flipped;
      setFlipped(nextFlip);
      rawYaw.set(nextFlip ? 180 : 0);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setInteracted(true);
    dragState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      baseYaw: flipped ? 180 : 0,
      moved: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragState.current;
    if (!st.active || st.pointerId !== e.pointerId) {
      if (interactive && !reduce && e.pointerType !== "touch") {
        const rect = e.currentTarget.getBoundingClientRect();
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rawPitch.set(ny * -12);
      }
      return;
    }

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.hypot(dx, dy) > 5) st.moved = true;

    const dampedX = Math.max(-135, Math.min(135, dx * 0.68));
    const dampedY = Math.max(-35, Math.min(105, dy * 0.52));

    rawX.set(dampedX);
    rawY.set(dampedY);
    rawYaw.set(st.baseYaw + dx * 0.85);
    rawPitch.set(Math.max(-18, Math.min(18, -dy * 0.12)));
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragState.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    st.active = false;

    const dx = e.clientX - st.startX;
    let nextFlip = flipped;
    if (Math.abs(dx) > 85) {
      nextFlip = !flipped;
    }
    setFlipped(nextFlip);
    rawX.set(0);
    rawY.set(0);
    rawPitch.set(0);
    rawYaw.set(nextFlip ? 180 : 0);
  };

  const toggleFlip = () => {
    setInteracted(true);
    const next = !flipped;
    setFlipped(next);
    rawYaw.set(next ? 180 : 0);
  };

  const metalGrad =
    metal === "gold"
      ? "from-amber-200 via-yellow-400 to-amber-600"
      : metal === "dark"
        ? "from-slate-600 via-slate-800 to-slate-950"
        : "from-white via-slate-200 to-slate-400";

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex flex-col items-center select-none",
        anchor === "left" ? "items-start" : anchor === "right" ? "items-end" : "items-center",
        className,
      )}
    >
      {/* Top Anchor Point + Woven Fabric Strap + Silver Clasp */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 flex flex-col items-center"
      >
        <div className="size-4 rounded-full border-2 border-[#08143F]/35 bg-gradient-to-b from-white to-slate-300 shadow-md" />

        <motion.div
          style={
            reduce
              ? undefined
              : {
                  rotateZ: strapAngle,
                  scaleY: strapScaleY,
                  transformOrigin: "top center",
                }
          }
          className="flex flex-col items-center"
        >
          {/* Woven Fabric Strap with repeating SINAN. branding */}
          <div
            style={{
              width: strapWidthPx,
              height: strapHeightPx,
              backgroundColor: strapColor,
              backgroundImage: `url(${strapImage})`,
              backgroundSize: `${strapHeightPx * 1.4}px ${strapWidthPx}px`,
              backgroundRepeat: "repeat",
            }}
            className="relative overflow-hidden rounded-b-md border-x border-white/20 shadow-[0_12px_24px_-6px_rgba(8,20,63,0.45)]"
          >
            <div
              className="absolute inset-0 flex flex-col items-center justify-around py-2"
              style={{
                background:
                  "linear-gradient(90deg, rgba(59,130,246,0.35) 0%, rgba(11,21,48,0.88) 12%, rgba(15,30,68,0.92) 50%, rgba(11,21,48,0.88) 88%, rgba(59,130,246,0.35) 100%)",
              }}
            >
              <span className="-rotate-90 font-display text-[11px] tracking-[0.22em] text-white/95">
                SINAN.
              </span>
              <span className="size-1 rounded-full bg-blue-400" />
              <span className="-rotate-90 font-display text-[11px] tracking-[0.22em] text-white/95">
                SINAN.
              </span>
            </div>
          </div>

          {/* Silver Metallic Stitch Crimper & Lobster Clasp Assembly */}
          <div
            className={cn(
              "h-3 w-10 rounded-sm border border-slate-400/80 bg-gradient-to-b shadow-sm",
              metalGrad,
            )}
          />
          <div
            className={cn(
              "h-3.5 w-3.5 rounded-full border border-slate-400 bg-gradient-to-b shadow-sm -mt-0.5",
              metalGrad,
            )}
          />
          <div
            className={cn(
              "h-4 w-2.5 rounded-b-md border border-slate-400 bg-gradient-to-b shadow-md -mt-1",
              metalGrad,
            )}
          />
        </motion.div>
      </div>

      {/* Hanging 3D Identity Card */}
      <div
        style={{ perspective: "1200px" }}
        className="-mt-2.5 flex flex-col items-center"
      >
        <motion.div
          data-cursor-state="drag"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={() => {
            if (!dragState.current.active) rawPitch.set(0);
          }}
          style={{
            width: baseCardWidth,
            height: baseCardHeight,
            x: reduce ? 0 : x,
            y: reduce ? 0 : y,
            rotateZ: reduce ? 0 : swingZ,
            rotateY: reduce ? (flipped ? 180 : 0) : rotateY,
            rotateX: reduce ? 0 : rotateX,
            transformStyle: "preserve-3d",
            transformOrigin: "50% 0%",
            touchAction: "pan-y",
          }}
          className={cn(
            "relative select-none will-change-transform",
            interactive && "cursor-grab active:cursor-grabbing",
          )}
        >
          {/* Card Front Face */}
          <div
            style={{
              borderRadius: radiusPx,
              backgroundColor: cardColor,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
            className="absolute inset-0 flex flex-col overflow-hidden border-[2.5px] border-white/85 shadow-[0_30px_65px_-15px_rgba(12,32,85,0.42),0_0_0_1px_rgba(15,23,42,0.08)]"
          >
            {portraitImage ? (
              <>
                {/* Upper Cobalt Portrait Area with Sky Texture & Dedicated Transparent Portrait */}
                <div className="relative flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_50%_38%,#3070f6_0%,#1844be_65%,#133598_100%)]">
                  <Image
                    src="/images/sky-bg.jpg"
                    alt=""
                    fill
                    sizes="280px"
                    draggable={false}
                    className="pointer-events-none select-none object-cover opacity-20 mix-blend-soft-light"
                  />

                  {/* Badge Top Slot Hole */}
                  <div
                    aria-hidden="true"
                    className="relative z-20 mx-auto mt-2.5 h-2.5 w-14 rounded-full border border-white/45 bg-[#08143F]/65 shadow-inner"
                  />

                  {/* Badge Header Row */}
                  <div className="relative z-20 flex items-center justify-between px-4 pt-1 text-white">
                    <span className="font-display text-base tracking-wide">SINAN.</span>
                    <span className="font-mono text-[9.5px] font-semibold tracking-[0.18em] text-blue-100/90">
                      ID // 01
                    </span>
                  </div>

                  {/* Centered Head-and-Shoulders Crop with Headroom Below Slot & Header */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[21%]">
                    <Image
                      src={portraitImage}
                      alt="Muhammed Sinan — Creative developer and designer identity card"
                      fill
                      priority
                      sizes="320px"
                      draggable={false}
                      className="pointer-events-none select-none object-cover object-[67%_top]"
                    />
                  </div>
                </div>

                {/* Lower Pale-Blue Identity Strip */}
                <div className="relative z-20 flex flex-col justify-between border-t-2 border-[#1d4ed8]/35 bg-gradient-to-b from-[#eef6ff] to-[#e0edfc] px-4 py-3 text-[#08143F]">
                  <div>
                    <p className="font-sans text-[15px] font-bold leading-tight tracking-tight text-[#08143F]">
                      Muhammed Sinan
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#354865]">
                      Creative developer &amp; designer
                    </p>
                  </div>
                  <div className="mt-1.5 flex items-center justify-end">
                    <span className="rounded-full bg-[#1d4ed8] px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white">
                      KL · IN
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Image
                  src={frontImage}
                  alt="Muhammed Sinan — Creative developer and designer identity card"
                  fill
                  priority
                  sizes="300px"
                  draggable={false}
                  className={cn(
                    "pointer-events-none select-none",
                    imageFit === "contain" ? "object-contain" : "object-cover",
                  )}
                />

                {/* Badge Top Slot Hole */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-3 h-2.5 w-14 -translate-x-1/2 rounded-full border border-white/45 bg-[#08143F]/65 shadow-inner"
                />
              </>
            )}

            {/* Glossy Specular Highlight */}
            {finish === "glossy" && (
              <motion.div
                aria-hidden="true"
                style={{ background: glareBackground }}
                className="pointer-events-none absolute inset-0 z-30 mix-blend-screen"
              />
            )}
          </div>

          {/* Card Back Face (Rotated 180deg in Y) */}
          <div
            style={{
              borderRadius: radiusPx,
              backgroundColor: "#0a1638",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 overflow-hidden border-[2.5px] border-blue-200/55 shadow-[0_30px_65px_-15px_rgba(12,32,85,0.48)]"
          >
            <Image
              src={backImage}
              alt="SINAN. — Building ideas into digital experiences, Kerala, India"
              fill
              sizes="300px"
              draggable={false}
              className="pointer-events-none select-none object-cover"
            />

            {/* Badge Top Slot Hole on Back */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-3 h-2.5 w-14 -translate-x-1/2 rounded-full border border-blue-300/35 bg-[#04091a]/80 shadow-inner"
            />

            {finish === "glossy" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.22)_0%,transparent_48%,rgba(59,130,246,0.15)_100%)]"
              />
            )}
          </div>
        </motion.div>

        {/* Interactive Controls: "Drag to explore" hint + Flip toggle button */}
        <div className="mt-5 flex items-center gap-3">
          <AnimatePresence>
            {!interacted && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/60 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#08143F]/80 shadow-sm backdrop-blur-md"
              >
                <span className="size-1.5 rounded-full bg-[#1d4ed8]" />
                Drag to explore
              </motion.span>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={toggleFlip}
            aria-label={flipped ? "Show front of identity card" : "Flip identity card to view back"}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/65 px-3.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8] shadow-sm backdrop-blur-md transition-all hover:border-[#1d4ed8] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
          >
            <RotateCw aria-hidden="true" className="size-3" />
            <span>{flipped ? "Show front" : "Flip card"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
