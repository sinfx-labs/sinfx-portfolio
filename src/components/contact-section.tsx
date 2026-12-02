"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from "lucide-react";
import { siteConfig } from "@/data/site-config";
import { validateContact, type ContactErrors } from "@/lib/validation";
import { cn } from "@/lib/utils";

const PROJECT_TYPES = [
  "Website / Web App",
  "Graphic & Poster Design",
  "Video Editing & Motion",
  "Collaboration / Other",
] as const;

const DIRECT_CHANNELS = [
  {
    key: "whatsapp",
    name: "WhatsApp",
    icon: MessageCircle,
    href: process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/",
  },
  {
    key: "instagram",
    name: "Instagram",
    icon: Instagram,
    href: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://instagram.com/",
  },
  {
    key: "telegram",
    name: "Telegram",
    icon: Send,
    href: process.env.NEXT_PUBLIC_TELEGRAM_URL || "https://t.me/",
  },
  {
    key: "github",
    name: "GitHub",
    icon: Github,
    href: process.env.NEXT_PUBLIC_GITHUB_URL || "https://github.com/",
  },
  {
    key: "linkedin",
    name: "LinkedIn",
    icon: Linkedin,
    href: process.env.NEXT_PUBLIC_LINKEDIN_URL || "https://linkedin.com/",
  },
] as const;

export default function ContactSection() {
  const reduce = !!useReducedMotion();
  const contactEmail = siteConfig.email || "muhammedsinan@gmail.com";
  const sectionRef = useRef<HTMLElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const startedAtRef = useRef<number | null>(null);

  const [selectedService, setSelectedService] = useState<string>(PROJECT_TYPES[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    kind: "success" | "error" | "mailto";
    text: string;
    mailtoHref?: string;
  } | null>(null);
  const [showFloatingHireBar, setShowFloatingHireBar] = useState(false);

  // Track both IntersectionObserver (#contact and #site-footer) and scroll geometry so
  // the floating Hire Me bar displays during mid-page exploration and hides inside Contact or Footer.
  useEffect(() => {
    let contactInView = false;
    let footerInView = false;

    const computeVisibility = () => {
      const hero = document.getElementById("hero");
      const heroThreshold = hero ? hero.offsetHeight - window.innerHeight * 0.6 : 400;
      const pastHero = window.scrollY > heroThreshold;

      const contactEl = sectionRef.current;
      const footerEl = document.getElementById("site-footer");
      const contactNear = contactEl
        ? contactEl.getBoundingClientRect().top < window.innerHeight * 0.85 &&
          contactEl.getBoundingClientRect().bottom > 0
        : false;
      const footerNear = footerEl
        ? footerEl.getBoundingClientRect().top < window.innerHeight
        : false;

      setShowFloatingHireBar(pastHero && !contactInView && !footerInView && !contactNear && !footerNear);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target.id === "contact") contactInView = entry.isIntersecting;
          if (entry.target.id === "site-footer") footerInView = entry.isIntersecting;
        }
        computeVisibility();
      },
      { threshold: 0.01 },
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    const footerEl = document.getElementById("site-footer");
    if (footerEl) observer.observe(footerEl);

    computeVisibility();
    window.addEventListener("scroll", computeVisibility, { passive: true });
    window.addEventListener("resize", computeVisibility);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", computeVisibility);
      window.removeEventListener("resize", computeVisibility);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handleTriggerHireNow = () => {
    window.dispatchEvent(new CustomEvent("sinan:scroll-to", { detail: { id: "contact" } }));
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 450);
  };

  const buildMailtoHref = (senderName: string, senderEmail: string, senderMessage: string) => {
    const subject = encodeURIComponent(`[${selectedService}] Project Inquiry from ${senderName}`);
    const body = encodeURIComponent(
      `Hi Sinan,\n\nName: ${senderName}\nEmail: ${senderEmail}\nProject Type: ${selectedService}\n\n${senderMessage}`,
    );
    return `mailto:${contactEmail}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);

    const subject = `[${selectedService}] Inquiry from ${name.trim() || "Portfolio Visitor"}`;
    const check = validateContact({
      name,
      email,
      subject,
      message,
    });

    if (!check.valid) {
      setFieldErrors(check.errors);
      setStatusMessage({
        kind: "error",
        text: "Please check the highlighted fields before sending.",
      });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    const elapsed = startedAtRef.current ? Math.max(4000, Date.now() - startedAtRef.current) : 5000;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: check.values.name,
          email: check.values.email,
          subject: check.values.subject,
          message: check.values.message,
          company: "",
          elapsed,
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: ContactErrors;
      };

      if (res.ok) {
        setStatusMessage({
          kind: "success",
          text: "Inquiry sent — thank you! I will reply soon.",
        });
        setName("");
        setEmail("");
        setMessage("");
        startedAtRef.current = null;
        return;
      }

      if (res.status === 400 && payload.errors) {
        setFieldErrors(payload.errors);
        setStatusMessage({
          kind: "error",
          text: payload.error || "Please fix the highlighted fields.",
        });
        return;
      }

      if (res.status === 503) {
        setStatusMessage({
          kind: "mailto",
          text:
            payload.error ||
            "Direct form delivery is not configured yet on this server. Your email draft is ready below.",
          mailtoHref: buildMailtoHref(check.values.name, check.values.email, check.values.message),
        });
        return;
      }

      setStatusMessage({
        kind: "error",
        text: payload.error || "Could not send right now. Please email directly instead.",
        mailtoHref: buildMailtoHref(check.values.name, check.values.email, check.values.message),
      });
    } catch {
      setStatusMessage({
        kind: "mailto",
        text: "Network unavailable — use your email client link below to send your brief directly.",
        mailtoHref: buildMailtoHref(check.values.name, check.values.email, check.values.message),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        id="contact"
        ref={sectionRef}
        aria-labelledby="contact-heading"
        className="section-screen relative flex w-full scroll-mt-24 flex-col justify-center overflow-hidden bg-[#cbe0f7] pb-20 pt-24 text-[#08143F] sm:pb-24 sm:pt-28"
      >
        {/* Continuous open pale-blue sky background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <Image
            src="/images/sky-bg.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#cbe0f7]/85 via-[#cbe0f7]/70 to-[#cbe0f7]" />
        </div>

        <div className="container-x relative z-10">
          {/* Top Editorial Eyebrow */}
          <div className="mx-auto mb-12 flex max-w-6xl items-center justify-between border-b border-[#08143F]/15 pb-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[#1d4ed8]">
            <span>{"04 // CONTACT"}</span>
            <span className="inline-flex items-center gap-2 text-[#08143F]">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              {siteConfig.availabilityStatus}
            </span>
          </div>

          {/* Open Two-Column Composition on the Pale-Blue Surface */}
          <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Column: Heading, Direct Email, Copy Action & Social Text Links */}
            <div className="space-y-8 lg:col-span-5">
              <div>
                <h2
                  id="contact-heading"
                  className="font-sans text-4xl font-bold leading-[1.04] tracking-tight text-[#08143F] sm:text-5xl lg:text-6xl"
                >
                  Let&rsquo;s build something.
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-[#243654]">
                  Have a website, graphic identity, or motion project in mind? Share a short brief or reach out directly.
                </p>
              </div>

              {/* Configured Email & Copy Action */}
              <div className="space-y-3 border-t border-[#08143F]/15 pt-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1d4ed8]">
                  Direct Email
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <a
                    href={`mailto:${contactEmail}`}
                    data-cursor-label="Email"
                    className="inline-flex items-center gap-2 font-sans text-base font-bold text-[#08143F] underline-offset-4 transition-colors hover:text-[#1d4ed8] hover:underline sm:text-lg"
                  >
                    <Mail size={17} aria-hidden="true" className="shrink-0 text-[#1d4ed8]" />
                    <span className="break-all">{contactEmail}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    data-cursor-label="Copy"
                    aria-label={`Copy email address ${contactEmail}`}
                    className="inline-flex items-center gap-1.5 border-b border-[#1d4ed8]/45 pb-0.5 font-mono text-xs font-semibold text-[#1d4ed8] transition-colors hover:border-[#08143F] hover:text-[#08143F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8]"
                  >
                    {copied ? (
                      <>
                        <Check size={13} className="text-emerald-700" aria-hidden="true" />
                        <span className="text-emerald-800">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} aria-hidden="true" />
                        <span>Copy email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Social Links */}
              <div className="space-y-3 border-t border-[#08143F]/15 pt-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1d4ed8]">
                  Socials
                </p>
                <ul className="flex flex-wrap gap-x-5 gap-y-2.5">
                  {DIRECT_CHANNELS.map((ch) => {
                    const Icon = ch.icon;
                    return (
                      <li key={ch.key}>
                        <a
                          href={ch.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor-label={ch.name}
                          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#08143F] underline-offset-4 transition-colors hover:text-[#1d4ed8] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8]"
                        >
                          <Icon size={14} aria-hidden="true" className="text-[#1d4ed8]" />
                          <span>{ch.name}</span>
                          <ArrowUpRight
                            size={13}
                            aria-hidden="true"
                            className="opacity-65 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                          />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex flex-wrap items-center gap-4 border-t border-[#08143F]/15 pt-5 text-xs font-medium text-[#354865]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} aria-hidden="true" className="text-[#1d4ed8]" />
                  {siteConfig.location}
                </span>
                <span aria-hidden="true">·</span>
                <span>Replies typically within 24h</span>
              </div>
            </div>

            {/* Right Column: Open Underline Form Directly on the Pale-Blue Background */}
            <div className="lg:col-span-7">
              <form
                noValidate
                onSubmit={handleSubmit}
                onFocus={() => {
                  if (!startedAtRef.current) startedAtRef.current = Date.now();
                }}
                className="space-y-7"
              >
                {/* Single Project Type Selector */}
                <div>
                  <span
                    id="project-type-label"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1d4ed8]"
                  >
                    Project type
                  </span>
                  <div
                    role="radiogroup"
                    aria-labelledby="project-type-label"
                    className="mt-3 flex flex-wrap gap-2"
                  >
                    {PROJECT_TYPES.map((type) => {
                      const active = selectedService === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setSelectedService(type)}
                          className={cn(
                            "rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]",
                            active
                              ? "border-[#1d4ed8] bg-[#1d4ed8] text-white"
                              : "border-[#08143F]/22 bg-transparent text-[#08143F] hover:border-[#1d4ed8] hover:text-[#1d4ed8]",
                          )}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Underline Name & Email */}
                <div className="grid gap-7 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#08143F]"
                    >
                      Your name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="client-name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      aria-invalid={!!fieldErrors.name}
                      aria-describedby={fieldErrors.name ? "client-name-error" : undefined}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="John Doe"
                      className={cn(
                        "mt-2 w-full rounded-none border-0 border-b bg-transparent px-0 py-2.5 text-base text-[#08143F] placeholder:text-[#354865]/60 focus:outline-none",
                        fieldErrors.name
                          ? "border-rose-600 focus:border-rose-700"
                          : "border-[#08143F]/30 focus:border-[#1d4ed8]",
                      )}
                    />
                    {fieldErrors.name && (
                      <p id="client-name-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#08143F]"
                    >
                      Your email
                    </label>
                    <input
                      id="client-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      aria-invalid={!!fieldErrors.email}
                      aria-describedby={fieldErrors.email ? "client-email-error" : undefined}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="john@example.com"
                      className={cn(
                        "mt-2 w-full rounded-none border-0 border-b bg-transparent px-0 py-2.5 text-base text-[#08143F] placeholder:text-[#354865]/60 focus:outline-none",
                        fieldErrors.email
                          ? "border-rose-600 focus:border-rose-700"
                          : "border-[#08143F]/30 focus:border-[#1d4ed8]",
                      )}
                    />
                    {fieldErrors.email && (
                      <p id="client-email-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Underline Project Details */}
                <div>
                  <label
                    htmlFor="client-message"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#08143F]"
                  >
                    Project details
                  </label>
                  <textarea
                    id="client-message"
                    name="message"
                    rows={4}
                    required
                    value={message}
                    aria-invalid={!!fieldErrors.message}
                    aria-describedby={fieldErrors.message ? "client-message-error" : undefined}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="Share your goals, timeline, and links if any..."
                    className={cn(
                      "mt-2 w-full resize-y rounded-none border-0 border-b bg-transparent px-0 py-2.5 text-base text-[#08143F] placeholder:text-[#354865]/60 focus:outline-none",
                      fieldErrors.message
                        ? "border-rose-600 focus:border-rose-700"
                        : "border-[#08143F]/30 focus:border-[#1d4ed8]",
                    )}
                  />
                  {fieldErrors.message && (
                    <p id="client-message-error" role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {/* Submit Row & Feedback */}
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    data-cursor-label="Send"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-[#1d4ed8] px-8 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1e40af] disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d4ed8]"
                  >
                    <span>{submitting ? "Sending..." : "Send project inquiry"}</span>
                    <ArrowUpRight
                      size={17}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>

                  {statusMessage && (
                    <div
                      role={statusMessage.kind === "error" ? "alert" : "status"}
                      className={cn(
                        "flex flex-wrap items-center gap-2 text-xs font-semibold",
                        statusMessage.kind === "success"
                          ? "text-emerald-800"
                          : statusMessage.kind === "mailto"
                            ? "text-[#08143F]"
                            : "text-rose-700",
                      )}
                    >
                      {statusMessage.kind === "success" && (
                        <CheckCircle2 size={16} aria-hidden="true" className="shrink-0 text-emerald-700" />
                      )}
                      <span>{statusMessage.text}</span>
                      {statusMessage.mailtoHref && (
                        <a
                          href={statusMessage.mailtoHref}
                          className="underline decoration-[#1d4ed8] underline-offset-4 hover:text-[#1d4ed8]"
                        >
                          Open email draft
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Bottom "Hire Me" Dock Bar — hidden while in Contact or Footer */}
      <AnimatePresence>
        {showFloatingHireBar && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: reduce ? 0 : 0.12, ease: "easeOut" }}
            data-testid="floating-hire-bar"
            className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4"
          >
            <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/90 bg-white/85 py-2 pl-4 pr-2 text-[#08143F] shadow-[0_20px_50px_-12px_rgba(8,20,63,0.25)] backdrop-blur-2xl sm:gap-5 sm:pl-5">
              <div className="flex items-center gap-2.5">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="font-sans text-xs font-bold tracking-tight text-[#08143F] sm:text-sm">
                  Available for Hire
                </span>
                <span className="hidden rounded-full border border-[#1d4ed8]/20 bg-[#1d4ed8]/8 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1d4ed8] md:inline-block">
                  Web · Design · Video
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  data-cursor-label="Copy"
                  className="hidden items-center gap-1.5 rounded-full border border-[#08143F]/12 bg-white px-3.5 py-2 font-mono text-[11px] font-semibold text-[#08143F] transition-colors hover:border-[#1d4ed8] hover:text-[#1d4ed8] sm:inline-flex"
                >
                  {copied ? (
                    <>
                      <Check size={12} className="text-emerald-600" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} className="text-[#1d4ed8]" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleTriggerHireNow}
                  data-cursor-label="Hire Me"
                  className="group inline-flex items-center gap-1.5 rounded-full bg-[#1d4ed8] px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_10px_24px_-6px_rgba(29,78,216,0.65)] transition-all hover:bg-[#1e40af] sm:px-5 sm:py-2.5"
                >
                  <span>Hire Me</span>
                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
