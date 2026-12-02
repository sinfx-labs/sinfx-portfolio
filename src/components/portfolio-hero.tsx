"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { PerspectiveTunnelScene } from "@/components/ui/perspective-tunnel-hero";
import LandingPortrait from "@/components/landing-portrait";
import { siteConfig } from "@/data/site-config";

/**
 * ONE scroll timeline (a tall section with a sticky viewport) drives:
 *   0.00 – 0.68  camera flies through the tunnel
 *   0.50 – 0.78  background eases from near-black to the airy blue sky
 *   0.58 – 0.82  tunnel fades; SINAN lettering + portrait scale/fade in
 *   0.82 – 0.94  supporting text + nav appear
 *   0.94 – 1.00  hold on the finished landing screen
 * Normal page scrolling then continues into About. Scrolling up reverses it.
 */
export default function PortfolioHero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.45,
    restDelta: 0.0002,
  });
  const p = reduce ? scrollYProgress : smooth;

  const tunnelProgress = useTransform(p, [0, 0.68], [0, 1]);
  const tunnelOpacity = useTransform(p, [0.58, 0.8], [1, 0]);
  const tunnelVisibility = useTransform(p, (v) => (v > 0.82 ? "hidden" : "visible"));
  const lightBg = useTransform(p, [0.5, 0.78], [0, 1]);

  const wordOpacity = useTransform(p, [0.6, 0.82], [0, 1]);
  const wordScale = useTransform(p, [0.6, 0.9], [0.9, 1]);
  const portraitOpacity = useTransform(p, [0.56, 0.8], [0, 1]);
  const portraitScale = useTransform(p, [0.56, 0.9], [0.86, 1]);
  const portraitY = useTransform(p, [0.56, 0.9], [90, 0]);
  const infoOpacity = useTransform(p, [0.82, 0.94], [0, 1]);

  const landing = {
    wordOpacity,
    wordScale,
    portraitOpacity,
    portraitScale,
    portraitY,
    infoOpacity,
  };

  return (
    <section
      id="hero"
      ref={ref}
      aria-label={`${siteConfig.name} — introduction`}
      className="relative bg-[#04060e]"
      style={{ height: "420svh" }}
    >
      {/* HOME anchor: scrolls to the finished landing screen, not the tunnel start */}
      <div
        id="home"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 h-px w-px"
        style={{ top: "calc(100% - 100svh)" }}
      />

      <div className="hero-viewport sticky top-0 overflow-hidden">
        <motion.div
          aria-hidden="true"
          style={{ opacity: lightBg }}
          className="absolute inset-0 bg-[#c6def7]"
        />

        <LandingPortrait m={landing} skyOpacity={lightBg} />

        <motion.div
          className="absolute inset-0 z-20"
          style={{ opacity: tunnelOpacity, visibility: tunnelVisibility }}
        >
          <PerspectiveTunnelScene progress={tunnelProgress} />
        </motion.div>
      </div>
    </section>
  );
}
