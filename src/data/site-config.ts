/**
 * Central, editable content for the whole portfolio.
 * Contact and profile URLs come from environment variables (see .env.example)
 * so they can be configured without touching code. Unconfigured URLs stay
 * hidden so the site never publishes placeholder or dead links.
 */

export const siteConfig = {
  name: "Muhammed Sinan",
  displayName: "SINAN",
  brand: "SINAN.",
  role: "Creative Developer, Designer & Tech Enthusiast",
  heroRoles: "Creative Developer / Designer / Digital Creator",
  location: "Kerala, India",
  title: "Sinan — Creative Developer & Designer",
  description:
    "Explore the portfolio of Sinan, a creative developer and designer building interactive websites, visual experiences, and digital projects.",
  tagline: "Building ideas into digital experiences.",
  intro:
    "I’m a creative developer from Kerala. I build websites, design posters and edit films. I love turning a rough idea into something people can use, watch and share.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, ""),
  email: (process.env.NEXT_PUBLIC_EMAIL ?? "").trim(),
  availabilityStatus:
    (process.env.NEXT_PUBLIC_AVAILABILITY_STATUS ?? "").trim() || "Available for new projects",
  socials: [
    {
      key: "whatsapp",
      label: "WhatsApp",
      href: (process.env.NEXT_PUBLIC_WHATSAPP_URL ?? "").trim(),
      hoverColor: "hover:border-emerald-500/50 hover:text-emerald-600",
    },
    {
      key: "instagram",
      label: "Instagram",
      href: (process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "").trim(),
      hoverColor: "hover:border-pink-500/50 hover:text-pink-600",
    },
    {
      key: "telegram",
      label: "Telegram",
      href: (process.env.NEXT_PUBLIC_TELEGRAM_URL ?? "").trim(),
      hoverColor: "hover:border-sky-500/50 hover:text-sky-600",
    },
    {
      key: "github",
      label: "GitHub",
      href: (process.env.NEXT_PUBLIC_GITHUB_URL ?? "").trim(),
      hoverColor: "hover:border-[#1d4ed8]/60 hover:text-[#1d4ed8]",
    },
    {
      key: "linkedin",
      label: "LinkedIn",
      href: (process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "").trim(),
      hoverColor: "hover:border-[#1d4ed8]/60 hover:text-[#1d4ed8]",
    },
  ] as const,
} as const;

export type SocialKey = (typeof siteConfig.socials)[number]["key"];

/** Filters out empty or unreplaced placeholder strings (`YOUR_NUMBER`, `YOUR_USERNAME`). */
export const activeSocials = siteConfig.socials.filter(
  (s) =>
    s.href.length > 0 &&
    !s.href.includes("YOUR_NUMBER") &&
    !s.href.includes("YOUR_USERNAME"),
);

export const hasConfiguredEmail =
  siteConfig.email.length > 0 && !siteConfig.email.includes("YOUR_EMAIL");

export const navLinks = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
] as const;

export const contactLink = { label: "Contact", href: "/#contact" } as const;

/* -------------------------------------------------------------------- */
/* About                                                                  */
/* -------------------------------------------------------------------- */

export const aboutParagraphs = [
  "I’m a creative developer from Kerala. I build websites, design posters and edit films. I love turning a rough idea into something people can use, watch and share.",
];

export const aboutInterests = [
  {
    icon: "code",
    title: "Technology & Development",
    text: "Web development, AI and cybersecurity — learning how modern systems are built and how to make them better.",
  },
  {
    icon: "palette",
    title: "Design & Visual Storytelling",
    text: "Graphic design and video editing, shaping ideas into visuals and stories with intention.",
  },
  {
    icon: "rocket",
    title: "Innovation & Entrepreneurship",
    text: "Turning ideas into products and experiences, and thinking about how they create real value.",
  },
] as const;

/* -------------------------------------------------------------------- */
/* 5. Interactive App Shelf (4 Category Tabs + Editable Tool Array)       */
/* -------------------------------------------------------------------- */

export type ToolkitCategory = "Design" | "Video & Motion" | "Development" | "AI Tools";

export type ToolkitAppId =
  | "photoshop"
  | "illustrator"
  | "canva"
  | "premiere"
  | "aftereffects"
  | "davinci"
  | "vscode"
  | "html"
  | "css"
  | "javascript"
  | "typescript"
  | "react"
  | "python"
  | "firebase"
  | "antigravity"
  | "codex"
  | "claude"
  | "chatgpt"
  | "pixverse"
  | "gemini"
  | "perplexity"
  | "cursor"
  | "copilot";

export interface ToolkitApp {
  id: ToolkitAppId;
  name: string;
  shortName: string;
  category: ToolkitCategory;
  description: string;
  confirmed?: boolean;
}

export const TOOLKIT_CATEGORIES: ToolkitCategory[] = [
  "Development",
  "Design",
  "Video & Motion",
  "AI Tools",
];

export const toolkitApps: ToolkitApp[] = [
  // Design
  {
    id: "photoshop",
    name: "Adobe Photoshop",
    shortName: "Photoshop",
    category: "Design",
    description: "Image editing, photo compositing and poster artwork.",
    confirmed: true,
  },
  {
    id: "illustrator",
    name: "Adobe Illustrator",
    shortName: "Illustrator",
    category: "Design",
    description: "Vector graphics, logos and visual identity.",
    confirmed: true,
  },
  {
    id: "canva",
    name: "Canva",
    shortName: "Canva",
    category: "Design",
    description: "Designing posters, presentations and social graphics.",
    confirmed: true,
  },

  // Video & Motion
  {
    id: "premiere",
    name: "Adobe Premiere Pro",
    shortName: "Premiere Pro",
    category: "Video & Motion",
    description: "Cutting promotional reels, event edits, and paced stories.",
    confirmed: true,
  },
  {
    id: "aftereffects",
    name: "Adobe After Effects",
    shortName: "After Effects",
    category: "Video & Motion",
    description: "Animating titles, motion graphics, and layered transitions.",
    confirmed: true,
  },
  {
    id: "davinci",
    name: "DaVinci Resolve",
    shortName: "DaVinci Resolve",
    category: "Video & Motion",
    description: "Colour grading and finishing video edits.",
    confirmed: true,
  },

  // Development
  {
    id: "vscode",
    name: "Visual Studio Code",
    shortName: "VS Code",
    category: "Development",
    description: "Writing, organizing, and debugging frontend and full-stack code.",
    confirmed: true,
  },
  {
    id: "html",
    name: "HTML",
    shortName: "HTML",
    category: "Development",
    description: "Structuring accessible, semantic page layouts and landmarks.",
    confirmed: true,
  },
  {
    id: "css",
    name: "CSS",
    shortName: "CSS",
    category: "Development",
    description: "Crafting responsive layouts, editorial typography, and smooth motion.",
    confirmed: true,
  },
  {
    id: "javascript",
    name: "JavaScript",
    shortName: "JavaScript",
    category: "Development",
    description: "Adding interactive search, filtering, and client-side behaviour.",
    confirmed: true,
  },
  {
    id: "typescript",
    name: "TypeScript",
    shortName: "TypeScript",
    category: "Development",
    description: "Writing type-safe components and structured project data.",
    confirmed: true,
  },
  {
    id: "react",
    name: "React",
    shortName: "React",
    category: "Development",
    description: "Building reusable interfaces for websites and product catalogues.",
    confirmed: true,
  },
  {
    id: "python",
    name: "Python",
    shortName: "Python",
    category: "Development",
    description: "Writing utility scripts, data processing, and workflow automation.",
    confirmed: true,
  },
  {
    id: "firebase",
    name: "Firebase",
    shortName: "Firebase",
    category: "Development",
    description: "Powering live databases, real-time leaderboards, and web hosting.",
    confirmed: true,
  },

  // AI Tools
  {
    id: "antigravity",
    name: "Antigravity",
    shortName: "Antigravity",
    category: "AI Tools",
    description: "Assisting my development workflow.",
    confirmed: true,
  },
  {
    id: "codex",
    name: "Codex",
    shortName: "Codex",
    category: "AI Tools",
    description: "Helping implement, debug and improve code.",
    confirmed: true,
  },
  {
    id: "claude",
    name: "Claude",
    shortName: "Claude",
    category: "AI Tools",
    description: "Exploring ideas, planning and coding.",
    confirmed: true,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    shortName: "ChatGPT",
    category: "AI Tools",
    description: "Brainstorming concepts, drafting copy and problem-solving.",
    confirmed: true,
  },
  {
    id: "pixverse",
    name: "PixVerse",
    shortName: "PixVerse",
    category: "AI Tools",
    description: "Generating and experimenting with AI video concepts.",
    confirmed: true,
  },
];

/**
 * Additional candidate tools kept in configuration as suggestions.
 * Set `confirmed: true` and move into `toolkitApps` when confirmed.
 */
export const candidateToolkitApps: ToolkitApp[] = [
  {
    id: "gemini",
    name: "Gemini",
    shortName: "Gemini",
    category: "AI Tools",
    description: "Multimodal research and creative ideation.",
    confirmed: false,
  },
  {
    id: "perplexity",
    name: "Perplexity",
    shortName: "Perplexity",
    category: "AI Tools",
    description: "Fast technical lookup and source discovery.",
    confirmed: false,
  },
  {
    id: "cursor",
    name: "Cursor",
    shortName: "Cursor",
    category: "AI Tools",
    description: "AI-assisted code editing and refactoring.",
    confirmed: false,
  },
  {
    id: "copilot",
    name: "GitHub Copilot",
    shortName: "Copilot",
    category: "AI Tools",
    description: "Inline code completions inside the editor.",
    confirmed: false,
  },
];

/* -------------------------------------------------------------------- */
/* 6. Brief Experience Section ("Experience through making.")            */
/* -------------------------------------------------------------------- */

export interface ExperienceInPracticeEntry {
  eyebrow?: string;
  title: string;
  description: string;
  projectHref?: string;
  projectLabel?: string;
  projectLinks?: { href: string; label: string }[];
}

export const experienceInPractice: ExperienceInPracticeEntry[] = [
  {
    eyebrow: "01 // CAMPUS MEDIA",
    title: "Campus media",
    description:
      "Creating posters, promotional videos and event coverage through my media-wing responsibilities.",
  },
  {
    eyebrow: "02 // WEB PROJECTS",
    title: "My web development journey",
    description:
      "I’m Muhammed Sinan, a creative developer from Kerala. My web work ranges from campus tools to websites for businesses. For HISTORIA 2K25, I built a way for students to follow event results and team standings. On Rally Nutrition, I designed the path from finding a supplement to asking Rahul about it on WhatsApp. I also collaborate with Poseidon Dev and worked with VG Creation on Rally Nutrition.",
    projectLinks: [
      { href: "/projects/web-project-01", label: "View HISTORIA 2K25" },
      { href: "/projects/rally-nutrition", label: "Explore Rally Nutrition" },
    ],
  },
  {
    eyebrow: "03 // CREATIVE EXPLORATION",
    title: "Creative exploration",
    description:
      "Combining design, filmmaking and development while exploring AI and useful digital products.",
  },
];

export interface ExperienceEntry {
  title: string;
  description: string;
  period?: string;
  organisation?: string;
}

export const experience: ExperienceEntry[] = experienceInPractice.map((e) => ({
  title: e.title,
  description: e.description,
}));

export interface JourneyEntry {
  title: string;
  description: string;
  period?: string;
  ongoing?: boolean;
}

export const journey: JourneyEntry[] = [];
