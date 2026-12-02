"use client";

import {
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ElementType,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "@/lib/utils";

export interface ElasticLetteringProps {
  text?: string;
  /** Optional explicit line groupings for desktop (`lg:`) while allowing natural wrap on mobile/tablet. */
  desktopLines?: string[];
  as?: "span" | "div" | "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  fontSize?: number | string;
  fontWeight?: number;
  letterSpacing?: string;
  lineHeight?: number;
  align?: "left" | "center" | "right";
  color?: string;
  tensionColor?: string;
  tensionTint?: number;
  tension?: number;
  stiffness?: number;
  bounce?: number;
  reach?: number | string;
  squash?: number;
  tilt?: number;
  lift?: number;
  throwable?: boolean;
  pluckOnClick?: boolean;
  pluckStrength?: number;
  hint?: boolean;
  interactive?: boolean;
  className?: string;
  style?: CSSProperties;
  id?: string;
}

interface GlyphState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [8, 20, 63];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixRgb(a: [number, number, number], b: [number, number, number], t: number): string {
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function ElasticLettering({
  text = "Built to bounce back",
  desktopLines,
  as = "span",
  fontSize = "clamp(2.75rem, 8vw, 6.5rem)",
  fontWeight = 700,
  letterSpacing = "-0.035em",
  lineHeight = 1.05,
  align = "center",
  color = "#08143F",
  tensionColor = "#245BFF",
  tensionTint = 0.65,
  tension = 0.6,
  stiffness = 1.2,
  bounce = 0.5,
  reach = 3,
  squash = 0.35,
  tilt = 0.3,
  lift = 0.25,
  throwable = true,
  pluckOnClick = true,
  pluckStrength = 0.8,
  hint = true,
  interactive = true,
  className,
  style,
  id,
}: ElasticLetteringProps) {
  const Tag = as as ElementType;
  const containerRef = useRef<HTMLElement | null>(null);
  const glyphElsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const statesRef = useRef<GlyphState[]>([]);
  const rafRef = useRef<number>(0);
  const reduceMotionRef = useRef<boolean>(false);

  const dragRef = useRef<{
    active: boolean;
    index: number;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    vx: number;
    vy: number;
    moved: boolean;
  }>({
    active: false,
    index: -1,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    vx: 0,
    vy: 0,
    moved: false,
  });

  // Group into lines (for desktop) and words (for natural wrapping on tablet/mobile)
  const lineGroups = useMemo(() => {
    const rawLines = desktopLines && desktopLines.length > 0 ? desktopLines : [text];
    let charCounter = 0;
    return rawLines.map((lineStr) => {
      const rawWords = lineStr.trim().split(/\s+/);
      return rawWords.map((word) =>
        Array.from(word).map((ch) => ({
          ch,
          index: charCounter++,
        })),
      );
    });
  }, [text, desktopLines]);

  const totalChars = useMemo(
    () =>
      lineGroups.reduce(
        (acc, line) => acc + line.reduce((wAcc, w) => wAcc + w.length, 0),
        0,
      ),
    [lineGroups],
  );

  const baseRgb = useMemo(() => parseHexRgb(color), [color]);
  const stretchRgb = useMemo(() => parseHexRgb(tensionColor), [tensionColor]);

  const numericReachPx = useMemo(() => {
    if (typeof reach === "number") return Math.max(24, reach * 28);
    const parsed = parseFloat(reach);
    return Number.isNaN(parsed) ? 84 : Math.max(24, parsed * 28);
  }, [reach]);

  useEffect(() => {
    statesRef.current = Array.from({ length: totalChars }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
    }));
  }, [totalChars]);

  // Reset any active transforms when fonts finish loading or window resizes
  useEffect(() => {
    const resetGlyphs = () => {
      for (let i = 0; i < statesRef.current.length; i++) {
        const st = statesRef.current[i];
        const el = glyphElsRef.current[i];
        if (st) {
          st.x = 0;
          st.y = 0;
          st.vx = 0;
          st.vy = 0;
        }
        if (el) {
          el.style.transform = "";
          el.style.color = "";
          el.style.zIndex = "";
        }
      }
    };
    window.addEventListener("resize", resetGlyphs, { passive: true });
    document.fonts?.ready?.then(resetGlyphs).catch(() => {});
    return () => window.removeEventListener("resize", resetGlyphs);
  }, []);

  const startLoop = () => {
    if (rafRef.current) return;

    const step = () => {
      rafRef.current = 0;
      const states = statesRef.current;
      const els = glyphElsRef.current;
      const drag = dragRef.current;

      const kSpring = 180 * Math.max(0.2, Math.min(4, stiffness));
      const zeta = Math.max(0.18, 1 - Math.max(0, Math.min(1, bounce)) * 0.72);
      const damping = 2 * zeta * Math.sqrt(kSpring);
      const dt = 1 / 60;

      let anyMoving = drag.active;

      for (let i = 0; i < states.length; i++) {
        const st = states[i];
        const el = els[i];
        if (!st || !el) continue;

        if (drag.active) {
          const dist = Math.abs(i - drag.index);
          const sigma = 0.65 + Math.max(0.05, tension) * 3.8;
          const weight = dist === 0 ? 1 : Math.exp(-(dist * dist) / (2 * sigma * sigma)) * tension;
          const targetX = states[drag.index].tx * weight;
          const targetY = states[drag.index].ty * weight;
          st.x += (targetX - st.x) * (dist === 0 ? 0.45 : 0.28);
          st.y += (targetY - st.y) * (dist === 0 ? 0.45 : 0.28);
          st.vx = 0;
          st.vy = 0;
        } else {
          const ax = -kSpring * st.x - damping * st.vx;
          const ay = -kSpring * st.y - damping * st.vy;
          st.vx += ax * dt;
          st.vy += ay * dt;
          st.x += st.vx * dt;
          st.y += st.vy * dt;
        }

        const displacement = Math.hypot(st.x, st.y);
        const speed = Math.hypot(st.vx, st.vy);

        if (displacement > 0.15 || speed > 0.5) {
          anyMoving = true;
          const normDisp = Math.min(1, displacement / numericReachPx);

          const prevY = i > 0 ? states[i - 1].y : st.y;
          const nextY = i < states.length - 1 ? states[i + 1].y : st.y;
          const slopeDeg = Math.max(-28, Math.min(28, (nextY - prevY) * 0.45 * tilt));

          const heldBoost = drag.active && i === drag.index ? lift * 0.28 : 0;
          const velStretch = Math.min(0.24, (speed / 900) * squash);
          const scaleX = 1 + heldBoost - velStretch * 0.4;
          const scaleY = 1 + heldBoost + velStretch;

          el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) rotate(${slopeDeg.toFixed(2)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
          el.style.color = mixRgb(baseRgb, stretchRgb, normDisp * tensionTint);
          el.style.zIndex = drag.active && i === drag.index ? "10" : normDisp > 0.1 ? "5" : "";
        } else {
          st.x = 0;
          st.y = 0;
          st.vx = 0;
          st.vy = 0;
          el.style.transform = "";
          el.style.color = "";
          el.style.zIndex = "";
        }
      }

      if (anyMoving) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const pluckIndex = (centerIdx: number, strengthMultiplier = 1) => {
    if (reduceMotionRef.current || !interactive) return;
    const states = statesRef.current;
    const impulse = -290 * pluckStrength * strengthMultiplier;
    const sigma = 1.1 + tension * 2.5;
    for (let i = 0; i < states.length; i++) {
      const d = i - centerIdx;
      const w = Math.exp(-(d * d) / (2 * sigma * sigma));
      states[i].vy += impulse * w;
      states[i].vx += d * 18 * w * pluckStrength;
    }
    startLoop();
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceMotionRef.current = mq.matches;
    const onChange = () => {
      reduceMotionRef.current = mq.matches;
    };
    mq.addEventListener("change", onChange);
    return () => {
      mq.removeEventListener("change", onChange);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!hint || !interactive) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let timer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (reduceMotionRef.current) return;
        timer = window.setTimeout(() => {
          const targetIdx = Math.min(6, Math.floor(totalChars * 0.2));
          pluckIndex(targetIdx, 0.72);
        }, 380);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hint, interactive, totalChars]);

  const onPointerDown = (index: number, e: ReactPointerEvent<HTMLSpanElement>) => {
    if (!interactive || reduceMotionRef.current) return;
    if (e.pointerType === "touch") {
      if (pluckOnClick) pluckIndex(index, 0.85);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const now = performance.now();
    dragRef.current = {
      active: true,
      index,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: now,
      vx: 0,
      vy: 0,
      moved: false,
    };
    statesRef.current[index].tx = 0;
    statesRef.current[index].ty = 0;
    startLoop();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLSpanElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dt = Math.max(1, now - drag.lastTime);
    const rawDx = e.clientX - drag.startX;
    const rawDy = e.clientY - drag.startY;

    if (Math.hypot(rawDx, rawDy) > 5) {
      drag.moved = true;
    }

    drag.vx = ((e.clientX - drag.lastX) / dt) * 1000;
    drag.vy = ((e.clientY - drag.lastY) / dt) * 1000;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.lastTime = now;

    const dist = Math.hypot(rawDx, rawDy);
    const maxR = numericReachPx;
    const dampedDist = dist <= maxR ? dist : maxR + (dist - maxR) * 0.28;
    const scale = dist > 0 ? dampedDist / dist : 0;

    const st = statesRef.current[drag.index];
    if (st) {
      st.tx = rawDx * scale;
      st.ty = rawDy * scale;
    }
    startLoop();
  };

  const endDrag = (e: ReactPointerEvent<HTMLSpanElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const idx = drag.index;
    const wasMoved = drag.moved;
    const releaseVx = drag.vx;
    const releaseVy = drag.vy;

    drag.active = false;
    drag.index = -1;

    if (!wasMoved && pluckOnClick) {
      pluckIndex(idx, 1);
      return;
    }

    if (throwable && statesRef.current[idx]) {
      const maxVel = 950;
      const vx = Math.max(-maxVel, Math.min(maxVel, releaseVx * 0.35));
      const vy = Math.max(-maxVel, Math.min(maxVel, releaseVy * 0.35));
      const sigma = 0.8 + tension * 2.8;
      for (let i = 0; i < statesRef.current.length; i++) {
        const d = i - idx;
        const w = Math.exp(-(d * d) / (2 * sigma * sigma));
        statesRef.current[i].vx += vx * w;
        statesRef.current[i].vy += vy * w;
      }
    }
    startLoop();
  };

  return (
    <Tag
      ref={containerRef}
      id={id}
      className={cn("relative select-none", className)}
      style={{
        fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize,
        fontWeight,
        letterSpacing,
        lineHeight,
        textAlign: align,
        color,
        ...style,
      }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline">
        {lineGroups.map((wordsInLine, lineIdx) => (
          <span
            key={lineIdx}
            className={cn(
              "inline",
              lineGroups.length > 1 && "lg:block",
            )}
          >
            {wordsInLine.map((word, wIdx) => (
              <span key={wIdx} className="inline-block whitespace-nowrap">
                {word.map(({ ch, index }) => (
                  <span
                    key={index}
                    ref={(el) => {
                      glyphElsRef.current[index] = el;
                    }}
                    onPointerDown={(e) => onPointerDown(index, e)}
                    onPointerMove={onPointerMove}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    style={{ touchAction: "pan-y" }}
                    className={cn(
                      "relative inline-block origin-center will-change-transform",
                      interactive && "cursor-grab active:cursor-grabbing",
                    )}
                  >
                    {ch}
                  </span>
                ))}
                {wIdx < wordsInLine.length - 1 || lineIdx < lineGroups.length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </span>
        ))}
      </span>
    </Tag>
  );
}

export default ElasticLettering;
