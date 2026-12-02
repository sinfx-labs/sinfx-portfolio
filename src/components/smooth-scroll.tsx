"use client";

import { useEffect } from "react";

/**
 * Buttery ease-in-out quintic/cubic blend for navigation link glides:
 * gently accelerates from rest and feather-lands at the destination section.
 */
function easeInOutButter(t: number): number {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Studio-grade smooth scroll controller:
 * 1. Inertial RAF interpolation for mouse-wheel & trackpad scrolling.
 * 2. Dedicated eased glide animation (`easeInOutButter`) when clicking any
 *    navbar, hero, or footer anchor link (`#home`, `#about`, `#projects`, `#skills`, `#contact`).
 * 3. Seamless handoff if the user scrolls with the wheel mid-glide.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchPrimary = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (reduceMotion) return;

    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId: number | null = null;
    let mode: "idle" | "wheel" | "glide" = "idle";

    // Glide state for nav link clicks
    let glideStartY = 0;
    let glideEndY = 0;
    let glideStartTime = 0;
    let glideDuration = 900;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const clamp = (val: number, min: number, max: number) =>
      Math.min(max, Math.max(min, val));

    const hasScrollableParent = (el: Element | null, deltaY: number): boolean => {
      let node: Element | null = el;
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node);
        const overflowY = style.overflowY;
        const isScrollable = overflowY === "auto" || overflowY === "scroll";
        if (isScrollable && node.scrollHeight > node.clientHeight) {
          const atTop = node.scrollTop <= 0 && deltaY < 0;
          const atBottom =
            Math.ceil(node.scrollTop + node.clientHeight) >= node.scrollHeight &&
            deltaY > 0;
          if (!atTop && !atBottom) return true;
        }
        node = node.parentElement;
      }
      return false;
    };

    const tick = (now: number) => {
      if (mode === "glide") {
        const elapsed = Math.max(0, now - glideStartTime);
        const progress = Math.min(1, elapsed / glideDuration);
        const eased = easeInOutButter(progress);

        currentY = glideStartY + (glideEndY - glideStartY) * eased;
        targetY = currentY;
        window.scrollTo(0, currentY);

        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          currentY = glideEndY;
          targetY = glideEndY;
          window.scrollTo(0, Math.round(currentY));
          mode = "idle";
          rafId = null;
        }
        return;
      }

      if (mode === "wheel") {
        const diff = targetY - currentY;
        if (Math.abs(diff) < 0.35) {
          currentY = targetY;
          window.scrollTo(0, Math.round(currentY));
          mode = "idle";
          rafId = null;
          return;
        }

        currentY += diff * 0.115;
        window.scrollTo(0, currentY);
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startButterGlide = (destY: number) => {
      const clampedDest = clamp(destY, 0, getMaxScroll());
      const startPos = window.scrollY;
      const distance = Math.abs(clampedDest - startPos);

      if (distance < 2) {
        window.scrollTo(0, clampedDest);
        currentY = clampedDest;
        targetY = clampedDest;
        return;
      }

      glideStartY = startPos;
      glideEndY = clampedDest;
      glideStartTime = performance.now();
      // Scale duration smoothly with distance (between 720ms and 1180ms)
      glideDuration = clamp(560 + Math.sqrt(distance) * 9.5, 720, 1180);

      currentY = startPos;
      targetY = clampedDest;
      mode = "glide";

      window.dispatchEvent(
        new CustomEvent("sinan:glide-start", {
          detail: { duration: glideDuration, destination: clampedDest },
        }),
      );

      ensureLoop();
    };

    const resolveSectionDestY = (id: string): number | null => {
      const targetEl = document.getElementById(id);
      if (!targetEl) return null;
      const rect = targetEl.getBoundingClientRect();
      // #home is the landing portrait anchor inside #hero; align it to viewport top
      const navOffset = id === "home" || id === "hero" ? 0 : 88;
      return rect.top + window.scrollY - navOffset;
    };

    const onWheel = (e: WheelEvent) => {
      if (isTouchPrimary) return;
      if (e.ctrlKey || e.metaKey) return;
      if (document.body.style.overflow === "hidden") return;
      if (hasScrollableParent(e.target as Element | null, e.deltaY)) return;

      e.preventDefault();

      if (mode === "idle" || mode === "glide") {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 36;
      else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

      const multiplier = Math.abs(delta) >= 80 ? 0.95 : 1;
      targetY = clamp(targetY + delta * multiplier, 0, getMaxScroll());
      mode = "wheel";
      ensureLoop();
    };

    // Capture-phase click listener so we intercept Next.js <Link href="/#...">
    // before Next.js router performs an instant jump.
    const onClickCapture = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      const hashIndex = href.indexOf("#");
      if (hashIndex === -1) return;

      const pathPart = href.slice(0, hashIndex);
      if (pathPart && pathPart !== "/" && pathPart !== window.location.pathname) {
        return;
      }

      const id = href.slice(hashIndex + 1);
      if (!id) return;

      const destY = resolveSectionDestY(id);
      if (destY === null) return;

      e.preventDefault();
      e.stopPropagation();

      window.history.pushState(null, "", `#${id}`);
      window.dispatchEvent(
        new CustomEvent("sinan:nav-select", { detail: { id } }),
      );
      startButterGlide(destY);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (document.body.style.overflow === "hidden") return;
      const activeEl = document.activeElement as HTMLElement | null;
      const activeTag = activeEl?.tagName.toLowerCase();
      if (
        activeTag === "input" ||
        activeTag === "textarea" ||
        activeTag === "select" ||
        activeEl?.isContentEditable
      ) {
        return;
      }

      if (
        e.key === " " &&
        activeEl?.closest(
          'button, a[href], summary, [role="button"], [role="radio"], [role="tab"], [role="checkbox"], [role="switch"], [role="link"]',
        )
      ) {
        return;
      }

      const step = 120;
      const pageStep = window.innerHeight * 0.82;
      const base = mode === "wheel" ? targetY : window.scrollY;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        currentY = window.scrollY;
        targetY = clamp(base + step, 0, getMaxScroll());
        mode = "wheel";
        ensureLoop();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        currentY = window.scrollY;
        targetY = clamp(base - step, 0, getMaxScroll());
        mode = "wheel";
        ensureLoop();
      } else if (e.key === "PageDown" || (e.key === " " && !e.shiftKey)) {
        e.preventDefault();
        startButterGlide(window.scrollY + pageStep);
      } else if (e.key === "PageUp" || (e.key === " " && e.shiftKey)) {
        e.preventDefault();
        startButterGlide(window.scrollY - pageStep);
      } else if (e.key === "Home") {
        e.preventDefault();
        startButterGlide(0);
      } else if (e.key === "End") {
        e.preventDefault();
        startButterGlide(getMaxScroll());
      }
    };

    const onNativeScroll = () => {
      if (mode === "idle") {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    const onCustomScrollTo = (e: Event) => {
      const custom = e as CustomEvent<{ top?: number; id?: string }>;
      if (typeof custom.detail?.top === "number") {
        startButterGlide(custom.detail.top);
      } else if (custom.detail?.id) {
        const destY = resolveSectionDestY(custom.detail.id);
        if (destY !== null) {
          window.history.pushState(null, "", `#${custom.detail.id}`);
          window.dispatchEvent(
            new CustomEvent("sinan:nav-select", {
              detail: { id: custom.detail.id },
            }),
          );
          startButterGlide(destY);
        }
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("click", onClickCapture, { capture: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("sinan:scroll-to", onCustomScrollTo);

    return () => {
      html.style.scrollBehavior = prevScrollBehavior;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("click", onClickCapture, { capture: true });
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("sinan:scroll-to", onCustomScrollTo);
    };
  }, []);

  return null;
}
