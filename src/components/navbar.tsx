"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { contactLink, navLinks, siteConfig } from "@/data/site-config";
import { cn } from "@/lib/utils";

const SECTION_IDS = ["about", "projects", "skills", "contact"] as const;

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  const [show, setShow] = useState(!isHome);
  const [heroEnd, setHeroEnd] = useState(0);
  const [active, setActive] = useState<string>("home");
  const [open, setOpen] = useState(false);
  const glideLockUntilRef = useRef<number>(0);

  const measure = useCallback(() => {
    const hero = document.getElementById("hero");
    setHeroEnd(hero ? hero.offsetHeight - window.innerHeight : 0);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    const hero = document.getElementById("hero");
    const ro = hero ? new ResizeObserver(measure) : null;
    if (hero && ro) ro.observe(hero);
    return () => {
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    };
  }, [measure, pathname]);

  useEffect(() => {
    const y = window.scrollY;
    setShow(!isHome || heroEnd <= 0 || y > heroEnd * 0.78);
  }, [isHome, heroEnd]);

  useMotionValueEvent(scrollY, "change", (y) => {
    setShow(!isHome || heroEnd <= 0 || y > heroEnd * 0.78);
  });

  useEffect(() => {
    if (!isHome) return;

    const onNavSelect = (e: Event) => {
      const custom = e as CustomEvent<{ id?: string }>;
      if (custom.detail?.id) {
        setActive(custom.detail.id === "hero" ? "home" : custom.detail.id);
        setOpen(false);
      }
    };

    const onGlideStart = (e: Event) => {
      const custom = e as CustomEvent<{ duration?: number }>;
      const dur = custom.detail?.duration ?? 900;
      glideLockUntilRef.current = performance.now() + dur + 80;
    };

    window.addEventListener("sinan:nav-select", onNavSelect);
    window.addEventListener("sinan:glide-start", onGlideStart);

    const els = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => !!el,
    );
    const io = new IntersectionObserver(
      (entries) => {
        if (performance.now() < glideLockUntilRef.current) return;
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-38% 0px -54% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const hero = document.getElementById("hero");
    const heroIo = hero
      ? new IntersectionObserver(
          ([e]) => {
            if (performance.now() < glideLockUntilRef.current) return;
            if (e.isIntersecting) setActive("home");
          },
          { rootMargin: "-38% 0px -54% 0px" },
        )
      : null;
    if (hero && heroIo) heroIo.observe(hero);
    return () => {
      window.removeEventListener("sinan:nav-select", onNavSelect);
      window.removeEventListener("sinan:glide-start", onGlideStart);
      io.disconnect();
      heroIo?.disconnect();
    };
  }, [isHome]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const hidden = isHome && !show && !open;

  return (
    <>
      <motion.header
        initial={false}
        animate={{ opacity: hidden ? 0 : 1, y: hidden ? -16 : 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-3 z-50 px-4 sm:top-5 sm:px-6"
        style={{ pointerEvents: hidden ? "none" : "auto" }}
        {...(hidden ? { inert: true } : {})}
      >
        <nav
          aria-label="Primary"
          className="relative mx-auto flex h-14 max-w-6xl items-center justify-between overflow-hidden rounded-2xl border border-white/85 bg-white/65 px-5 text-[#08143F] shadow-[0_16px_42px_-12px_rgba(8,20,63,0.14)] backdrop-blur-2xl transition-all duration-300 sm:h-16 sm:px-7"
        >
          {/* Left: Brand + Live Availability Dot */}
          <div className="flex items-center gap-3">
            <Link
              href="/#home"
              onClick={() => setOpen(false)}
              className="font-display text-2xl tracking-wide text-[#08143F] transition-colors hover:text-[#1d4ed8]"
              aria-label={`${siteConfig.displayName} — home`}
            >
              {siteConfig.brand}
            </Link>
            <span className="hidden items-center gap-1.5 rounded-full border border-[#1d4ed8]/20 bg-[#1d4ed8]/8 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1d4ed8] lg:inline-flex">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Available
            </span>
          </div>

          {/* Center: Sliding Pill Navigation */}
          <ul className="hidden items-center gap-1 rounded-full border border-white/75 bg-white/55 p-1 md:flex">
            {navLinks.map((l) => {
              const id = l.href.replace("/#", "");
              const isActive = active === id;
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold tracking-[0.08em] transition-colors duration-200",
                      isActive
                        ? "text-[#1d4ed8]"
                        : "text-[#08143F]/75 hover:text-[#08143F]",
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.65 }}
                        className="absolute inset-0 rounded-full border border-[#1d4ed8]/25 bg-white shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{l.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right: Contact Button + Mobile Menu Trigger */}
          <div className="flex items-center gap-3">
            <Link
              href={contactLink.href}
              data-cursor-label="Let's Talk"
              className={cn(
                "hidden items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold tracking-[0.1em] transition-all duration-200 md:inline-flex",
                active === "contact"
                  ? "bg-[#1d4ed8] text-white shadow-[0_8px_20px_-4px_rgba(29,78,216,0.55)]"
                  : "border border-[#1d4ed8]/30 bg-[#1d4ed8] text-white shadow-[0_8px_20px_-6px_rgba(29,78,216,0.45)] hover:-translate-y-0.5 hover:bg-[#1e40af]",
              )}
            >
              <span>{contactLink.label}</span>
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>

            <button
              type="button"
              className="inline-flex size-10 items-center justify-center rounded-xl border border-[#08143F]/10 bg-white/70 text-[#08143F] md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
            </button>
          </div>

          {/* Live Scroll Progress Bar along bottom edge */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#1d4ed8] via-[#38bdf8] to-[#1d4ed8]"
          />
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-[#dcebfa]/95 pt-24 text-[#08143F] backdrop-blur-xl md:hidden"
          >
            <ul className="container-x flex flex-col gap-2">
              {[...navLinks, contactLink].map((l, i) => {
                const id = l.href.replace("/#", "");
                const isActive = active === id;
                return (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i + 0.08 }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center justify-between border-b border-[#08143F]/10 py-4 font-display text-4xl uppercase tracking-wide",
                        isActive ? "text-[#1d4ed8]" : "text-[#08143F]",
                      )}
                    >
                      <span>{l.label}</span>
                      {l.href === contactLink.href && <ArrowUpRight aria-hidden="true" className="size-7" />}
                    </Link>
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
