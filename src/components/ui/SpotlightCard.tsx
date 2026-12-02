"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  theme?: "dark" | "light";
  spotlightColor?: string;
  intensity?: number;
  spotlightSize?: number;
  softness?: number;
  shape?: "circle" | "ellipse";
  borderGlow?: number;
  proximity?: number;
  smoothing?: number;
  grain?: number;
  ambient?: boolean;
  flare?: boolean;
  className?: string;
  style?: CSSProperties;
}

function hexToRgbString(hex: string): string {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `${r}, ${g}, ${b}`;
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return "29, 78, 216";
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export default function SpotlightCard({
  children,
  theme = "light",
  spotlightColor = "#1d4ed8",
  intensity = 0.14,
  spotlightSize = 280,
  softness = 0.75,
  shape = "circle",
  borderGlow = 0.7,
  proximity = 90,
  smoothing = 0.28,
  grain = 0,
  ambient = false,
  flare = false,
  className,
  style,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const borderRef = useRef<HTMLDivElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);
  const [hasFocus, setHasFocus] = useState(false);

  const rgb = hexToRgbString(spotlightColor);
  const stopPercent = Math.round(Math.max(25, Math.min(100, softness * 100)));
  const shapeToken = shape === "ellipse" ? "ellipse 130% 100%" : `circle ${spotlightSize}px`;

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    let raf = 0;
    let targetX = card.clientWidth / 2;
    let targetY = card.clientHeight / 2;
    let currX = targetX;
    let currY = targetY;
    let targetAlpha = ambient ? 0.55 : 0;
    let currAlpha = targetAlpha;

    const applyStyles = () => {
      if (spotRef.current) {
        spotRef.current.style.opacity = currAlpha.toFixed(3);
        spotRef.current.style.background = `radial-gradient(${shapeToken} at ${currX.toFixed(1)}px ${currY.toFixed(1)}px, rgba(${rgb}, ${intensity}) 0%, rgba(37, 99, 235, ${(intensity * 0.45).toFixed(3)}) ${Math.round(stopPercent * 0.55)}%, transparent ${stopPercent}%)`;
      }
      if (borderRef.current) {
        borderRef.current.style.opacity = (currAlpha * borderGlow).toFixed(3);
        borderRef.current.style.background = `radial-gradient(circle ${Math.round(spotlightSize * 1.15)}px at ${currX.toFixed(1)}px ${currY.toFixed(1)}px, rgba(29, 78, 216, 0.85), rgba(${rgb}, 0.4) 45%, transparent 78%)`;
      }
      if (flare && flareRef.current) {
        flareRef.current.style.opacity = (currAlpha * 0.75).toFixed(3);
        flareRef.current.style.background = `radial-gradient(300px 95px at ${currX.toFixed(1)}px 0px, rgba(37, 99, 235, 0.28), transparent 75%)`;
      }
    };

    const tick = () => {
      raf = 0;
      const factor = reduce ? 1 : Math.max(0.08, 1 - Math.max(0, Math.min(0.92, smoothing)));
      currX += (targetX - currX) * factor;
      currY += (targetY - currY) * factor;
      currAlpha += (targetAlpha - currAlpha) * factor;
      applyStyles();

      if (
        Math.abs(targetX - currX) > 0.4 ||
        Math.abs(targetY - currY) > 0.4 ||
        Math.abs(targetAlpha - currAlpha) > 0.01
      ) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const dx = x < 0 ? -x : x > rect.width ? x - rect.width : 0;
      const dy = y < 0 ? -y : y > rect.height ? y - rect.height : 0;
      const dist = Math.hypot(dx, dy);

      if (dist <= proximity) {
        targetX = x;
        targetY = y;
        targetAlpha = dist === 0 ? 1 : Math.max(0, 1 - dist / Math.max(1, proximity));
        wake();
      } else if (targetAlpha !== (ambient ? 0.55 : 0)) {
        targetAlpha = ambient ? 0.55 : 0;
        wake();
      }
    };

    applyStyles();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ambient, borderGlow, flare, intensity, proximity, rgb, shapeToken, smoothing, spotlightSize, stopPercent]);

  const isDark = theme === "dark";

  return (
    <div
      ref={cardRef}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHasFocus(false);
        }
      }}
      className={cn(
        "relative overflow-hidden rounded-[2rem] border transition-shadow duration-300",
        isDark
          ? "border-blue-300/20 bg-gradient-to-b from-[#071128] via-[#050c1f] to-[#040816] text-white shadow-[0_30px_80px_-20px_rgba(4,12,38,0.65)]"
          : "border-white/85 bg-white/65 text-[#08143F] shadow-[0_26px_65px_-18px_rgba(8,20,63,0.16)] backdrop-blur-xl",
        hasFocus && "ring-2 ring-[#1d4ed8]/60",
        className,
      )}
      style={style}
      {...rest}
    >
      {/* Calm resting ambient top glow */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0",
          isDark
            ? "bg-[radial-gradient(75%_50%_at_50%_0%,rgba(59,130,246,0.18)_0%,transparent_72%)]"
            : "bg-[radial-gradient(75%_55%_at_50%_0%,rgba(29,78,216,0.1)_0%,transparent_72%)]",
        )}
      />

      {/* Interactive pointer-tracking spotlight fill */}
      <div
        ref={spotRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{ opacity: ambient || hasFocus ? 0.55 : 0 }}
      />

      {/* Interactive top-edge specular flare */}
      {flare && (
        <div
          ref={flareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{ opacity: 0 }}
        />
      )}

      {/* Interactive border glow mask */}
      <div
        ref={borderRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] p-px [mask:linear-gradient(#fff_0_0)_content-box,linear-gradient(#fff_0_0)] [mask-composite:exclude]"
        style={{ opacity: 0 }}
      />

      {/* Optional subtle grain overlay */}
      {grain > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{ opacity: Math.min(0.4, grain) }}
        />
      )}

      {children}
    </div>
  );
}
