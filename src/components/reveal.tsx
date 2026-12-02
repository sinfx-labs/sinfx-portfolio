"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Fade + rise when scrolled into view (once). No motion when reduced-motion is on. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Word-by-word masked text reveal. Screen readers get the plain text;
 * the animated spans are aria-hidden.
 */
export function TextReveal({
  text,
  as: Tag = "h2",
  className,
  delay = 0,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span
              className="inline-block"
              initial={reduce ? false : { y: "110%" }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.8, delay: delay + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            >
              {w}
              {i < words.length - 1 ? "\u00A0" : ""}
            </motion.span>
          </span>
        ))}
      </span>
    </Tag>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  subtitle,
  dark = false,
  className,
}: {
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <Reveal>
        <p
          className={cn(
            "mb-5 font-mono text-xs uppercase tracking-[0.3em]",
            dark ? "text-blue-400" : "text-[var(--accent)]",
          )}
        >
          {index} — {eyebrow}
        </p>
      </Reveal>
      <TextReveal
        text={title}
        className="font-display text-5xl uppercase leading-[0.95] tracking-tight sm:text-6xl md:text-7xl"
      />
      {subtitle ? (
        <Reveal delay={0.15}>
          <p className={cn("mt-6 max-w-xl text-lg", dark ? "text-neutral-400" : "text-neutral-600")}>
            {subtitle}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
