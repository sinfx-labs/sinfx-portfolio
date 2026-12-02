"use client";

import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { contactLink, navLinks, siteConfig } from "@/data/site-config";

export default function Footer() {
  const reduce = !!useReducedMotion();
  const [year, setYear] = useState(() => new Date().getFullYear());

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const allNavLinks = [...navLinks, contactLink];

  const scrollToTop = () => {
    window.dispatchEvent(new CustomEvent("sinan:scroll-to", { detail: { top: 0 } }));
    if (reduce) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  return (
    <footer
      id="site-footer"
      className="relative w-full overflow-hidden rounded-none bg-[#08143F] text-[#F4EFE5]"
    >
      <div className="container-x py-12 sm:py-16 lg:py-20">
        {/* Oversized Cream Wordmark */}
        <div
          aria-hidden="true"
          className="flex w-full justify-center overflow-hidden select-none pb-8 sm:pb-12"
        >
          <span className="font-display text-[clamp(4.75rem,21vw,15.5rem)] uppercase leading-[0.84] tracking-tight text-[#F4EFE5]">
            {siteConfig.brand}
          </span>
        </div>

        {/* Compact Bottom Row (wraps cleanly on phones) */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-[#F4EFE5]/15 pt-6 text-xs text-[#F4EFE5]/80 sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p suppressHydrationWarning className="font-medium text-[#F4EFE5]">
              © {year} {siteConfig.name}
            </p>
            <span aria-hidden="true" className="text-[#F4EFE5]/35">
              ·
            </span>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#F4EFE5]/75">
              {siteConfig.location}
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium sm:text-sm">
              {allNavLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#F4EFE5]/80 underline-offset-4 transition-colors hover:text-[#F4EFE5] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4EFE5]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            data-cursor-label="Top"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#F4EFE5] transition-colors hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4EFE5]"
          >
            <span>Back to top</span>
            <ArrowUp aria-hidden="true" className="size-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
