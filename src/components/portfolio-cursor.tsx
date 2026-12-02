"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";

const TEXT_FIELD_SELECTOR = "input, textarea, select, [contenteditable='true']";
const INTERACTIVE_SELECTOR = "a, button, [role='button'], [role='tab'], summary";

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

function resolveTarget(el: Element | null): {
  interactive: boolean;
  label: string | null;
} {
  if (!el) return { interactive: false, label: null };

  const labelEl = el.closest<HTMLElement>("[data-cursor-label]");
  if (labelEl?.dataset.cursorLabel) {
    return { interactive: true, label: labelEl.dataset.cursorLabel };
  }

  const stateEl = el.closest<HTMLElement>("[data-cursor-state]");
  const state = stateEl?.dataset.cursorState?.toLowerCase();
  if (state === "view") return { interactive: true, label: "View" };
  if (state === "play") return { interactive: true, label: "Play" };
  if (state === "drag") return { interactive: true, label: "Drag" };

  if (el.closest(".gf-hit") || el.closest(".gf-front")) {
    return { interactive: true, label: "Open" };
  }

  if (el.closest(INTERACTIVE_SELECTOR)) {
    return { interactive: true, label: null };
  }

  return { interactive: false, label: null };
}

/**
 * Zero-jitter, GPU-accelerated studio cursor:
 * - Uses fixed numeric dimensions + pure transform `scale` (never animates `width: "auto"`),
 *   eliminating all hover jitter and off-center jumping.
 * - Instant pointer tracking (`rawX`, `rawY`) for the center dot so links and buttons feel razor-sharp,
 *   paired with a smooth spring ring that expands on hover.
 */
export function PortfolioCursor() {
  const reduce = !!useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [overField, setOverField] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  // Instant pointer coordinates
  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  // Tight, responsive spring for the outer ring
  const ringX = useSpring(rawX, { stiffness: 700, damping: 42, mass: 0.25 });
  const ringY = useSpring(rawY, { stiffness: 700, damping: 42, mass: 0.25 });

  const rippleId = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => {
      const matches = mq.matches;
      setEnabled(matches);
      document.documentElement.classList.toggle("sinan-cursor", matches);
    };
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      document.documentElement.classList.remove("sinan-cursor");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.toggle("sinan-cursor", !overField);
  }, [enabled, overField]);

  useEffect(() => {
    if (!enabled) return;

    let lastX = -1;
    let lastY = -1;
    let scrollRaf = 0;

    const inspect = (target: Element | null) => {
      setOverField(!!target?.closest(TEXT_FIELD_SELECTOR));
      const res = resolveTarget(target);
      setIsInteractive(res.interactive);
      setLabel(res.label);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      lastX = e.clientX;
      lastY = e.clientY;
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!visible) {
        ringX.jump(e.clientX);
        ringY.jump(e.clientY);
        setVisible(true);
      }
      inspect(e.target as Element | null);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      setIsPressed(true);
      if (!reduce) {
        const id = ++rippleId.current;
        setRipples((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }]);
        window.setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        }, 450);
      }
    };

    const onPointerUp = () => {
      setIsPressed(false);
    };

    const onScroll = () => {
      if (scrollRaf || lastX < 0) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        inspect(document.elementFromPoint(lastX, lastY));
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [enabled, visible, reduce, rawX, rawY, ringX, ringY]);

  if (!enabled || !visible || overField) return null;

  const x = reduce ? rawX : ringX;
  const y = reduce ? rawY : ringY;
  const ringScale = isPressed ? 0.78 : isInteractive ? 1.45 : 1;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Click Ripple */}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.65, scale: 0.3 }}
            animate={{ opacity: 0, scale: 2.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: "easeOut" }}
            style={{ left: r.x, top: r.y, translateX: "-50%", translateY: "-50%" }}
            className="fixed size-8 rounded-full border border-[#2563ff]"
          />
        ))}
      </AnimatePresence>

      {/* Fixed-Size GPU-Scaled Outer Ring + Instant Center Dot */}
      <motion.div
        style={{
          x,
          y,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          scale: ringScale,
        }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 520, damping: 30, mass: 0.3 }
        }
        className={
          isInteractive
            ? "flex size-8 items-center justify-center rounded-full border-[1.5px] border-[#2563ff] bg-[#2563ff]/18 shadow-[0_0_20px_rgba(37,99,255,0.45)]"
            : "flex size-7 items-center justify-center rounded-full border border-[#2563ff]/65 bg-[#2563ff]/[0.06]"
        }
      >
        <span
          className={
            isInteractive
              ? "size-2 rounded-full bg-[#2563ff] shadow-[0_0_8px_#2563ff]"
              : "size-2 rounded-full bg-[#1d4ed8] ring-1 ring-white/80"
          }
        />
      </motion.div>

      {/* Non-Reflowing Floating Action Badge beside the cursor */}
      <motion.div
        style={{
          x,
          y,
        }}
        className="fixed left-0 top-0 translate-x-5 translate-y-4"
      >
        <AnimatePresence mode="wait" initial={false}>
          {label && !isPressed && (
            <motion.span
              key={label}
              initial={reduce ? false : { opacity: 0, scale: 0.88, x: -4 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.88, x: -4 }}
              transition={{ duration: reduce ? 0 : 0.14 }}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/35 bg-[#08143F]/92 px-3 py-1 font-mono text-[9.5px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_8px_22px_-4px_rgba(8,20,63,0.5)] backdrop-blur-md"
            >
              <span className="size-1.5 rounded-full bg-[#38bdf8]" />
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default PortfolioCursor;
