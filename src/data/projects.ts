/**
 * Portfolio projects organized across Web Projects, Graphic Design, and Video Editing.
 * Counts and galleries derive directly from this array.
 */

export type ProjectCategory = "web" | "graphic" | "video";
export type ProjectStatus = "placeholder" | "in-progress" | "completed";

export interface GalleryImage {
  src: string;
  alt: string;
}

export interface CaseStudy {
  overview: string;
  contribution: string;
  highlights?: string[];
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  /** Short category subtitle displayed beneath previews (e.g. "Record Label Identity"). */
  projectType?: string;
  /** Optional editorial qualifier label (e.g. "Independent concept"). */
  conceptLabel?: string;
  shortDescription: string;
  thumbnail: string;
  /** Natural aspect ratio hint for poster/gallery layouts (e.g. "4 / 5", "9 / 16", "1 / 1"). */
  aspectRatio?: string;
  /** Optional verified duration for video entries (only shown when supplied). */
  duration?: string;
  tools: string[];
  status: ProjectStatus;
  liveUrl?: string;
  /** Optional custom CTA label when `liveUrl` is present (defaults to "Visit live site"). */
  liveLabel?: string;
  githubUrl?: string;
  /** Local file (/videos/x.mp4) or a YouTube / Vimeo URL. */
  videoUrl?: string;
  gallery?: GalleryImage[];
  caseStudy?: CaseStudy;
}

export interface ProjectFolder {
  category: ProjectCategory;
  label: string;
  description: string;
  art: "glacier" | "dusk" | "ember";
  seed: number;
  cursorLabel: string;
  fileCursorLabel: string;
}

export const projectFolders: ProjectFolder[] = [
  {
    category: "web",
    label: "Web Projects",
    description: "Websites and web apps built with code.",
    art: "glacier",
    seed: 4,
    cursorLabel: "Open Folder",
    fileCursorLabel: "View Project",
  },
  {
    category: "graphic",
    label: "Graphic Design",
    description: "Branding, posters and visual compositions.",
    art: "dusk",
    seed: 7,
    cursorLabel: "Open Folder",
    fileCursorLabel: "View Design",
  },
  {
    category: "video",
    label: "Video Editing",
    description: "Motion graphics, edits and visual storytelling.",
    art: "ember",
    seed: 2,
    cursorLabel: "Open Folder",
    fileCursorLabel: "Watch Video",
  },
];

export const projects: Project[] = [
  // ---- Web Projects (Curated public order) ---------------------------------
  {
    id: "web-rally-nutrition",
    slug: "rally-nutrition",
    title: "Rally Nutrition",
    category: "web",
    projectType: "Fitness and supplement website",
    shortDescription:
      "A fitness and supplement website for Rahul Vineeth. Visitors can explore Rahul’s story, search and filter the catalogue, and enquire about a specific product through WhatsApp.",
    thumbnail: "/images/projects/web/rally-desktop.webp",
    aspectRatio: "16 / 10",
    tools: ["React", "Next.js", "Tailwind CSS", "Responsive UI", "WhatsApp Enquiry"],
    status: "completed",
    // liveUrl: Supply confirmed live Rally Nutrition URL when ready to show "Visit live site"
    liveLabel: "Visit live site",
    gallery: [
      {
        src: "/images/projects/web/rally-desktop.webp",
        alt: "Rally Nutrition desktop homepage featuring Rahul Vineeth in front of oversized neon-green RAHUL lettering",
      },
      {
        src: "/images/projects/web/rally-catalogue.webp",
        alt: "Rally Nutrition searchable supplement catalogue with category filters, AED pricing, and 5% off tags",
      },
      {
        src: "/images/projects/web/rally-enquiry.webp",
        alt: "Rally Nutrition product detail page with pack size selection, pricing breakdown, and prefilled WhatsApp enquiry flow",
      },
      {
        src: "/images/projects/web/rally-mobile.webp",
        alt: "Rally Nutrition mobile layout showing responsive dark editorial hero and product CTA buttons",
      },
    ],
    caseStudy: {
      overview:
        "Built for coach Rahul Vineeth (with production partner VG Creation) to present Rally Nutrition’s supplement range in AED and convert product interest straight into a structured WhatsApp conversation.",
      contribution:
        "Visual direction, responsive UI design, React storefront architecture, live supplement catalogue search & category filtering, and prefilled product-specific WhatsApp enquiry handoff.",
      highlights: [
        "Black-and-neon-green editorial hero introducing Rahul Vineeth first on desktop and mobile",
        "Instant supplement search, category filters, AED price sorting, and 5% launch discount tags",
        "Product detail page generating a prefilled WhatsApp message with product name, pack size, and offer price",
      ],
    },
  },
  {
    id: "web-elsewhere",
    slug: "elsewhere",
    title: "Elsewhere",
    category: "web",
    projectType: "Editorial travel website",
    shortDescription:
      "A slow-travel website featuring alpine rail journeys, lakes, and mountain lodges, with destination guides and a ‘Plan your trip’ call to action.",
    thumbnail: "/images/projects/web/elsewhere-desktop.jpg",
    aspectRatio: "836 / 508",
    tools: ["Next.js", "React", "Tailwind CSS", "Editorial UI"],
    status: "completed",
    liveUrl: "https://travelsweb.vercel.app/",
    liveLabel: "Visit live website",
    gallery: [
      {
        src: "/images/projects/web/elsewhere-desktop.jpg",
        alt: "Elsewhere slow-travel website featuring the elsewhere wordmark, alpine mountain-and-lake hero, Travel at nature’s pace headline, and Plan your trip CTA",
      },
    ],
    caseStudy: {
      overview:
        "An editorial slow-travel platform celebrating alpine rail routes, mirror-still mountain lakes, and curated destination guides with a clean ‘Plan your trip’ call to action.",
      contribution:
        "Editorial art direction, hero typography pairing sans-serif display headings with expressive serif italics, responsive multi-slide framing, and front-end build.",
      highlights: [
        "Full-bleed mountain-and-lake hero card paired with an uncluttered minimalist cream header",
        "Clear destination navigation alongside primary ‘Explore destinations’ and ‘Plan your trip’ actions",
        "Responsive layout preserving headlines and full landscape imagery across mobile and desktop",
      ],
    },
  },
  {
    id: "web-01",
    slug: "web-project-01",
    title: "HISTORIA 2K25",
    category: "web",
    projectType: "Live event results and leaderboard",
    shortDescription:
      "Festival web platform featuring live public result announcements, automated team leaderboards and an admin publishing workflow.",
    thumbnail: "/images/projects/historia-2k25.jpg",
    aspectRatio: "16 / 10",
    tools: ["React", "Next.js", "TypeScript", "Firebase", "Tailwind CSS"],
    status: "completed",
    gallery: [
      {
        src: "/images/projects/historia-2k25.jpg",
        alt: "HISTORIA 2K25 live leaderboard and results interface",
      },
    ],
    caseStudy: {
      overview:
        "Built for HISTORIA 2K25 to give students, participants and organizers instant access to verified festival results and live house standings from any device.",
      contribution:
        "Full-stack web development and UI design — structured the real-time Firebase data model, public leaderboard view, category search, and admin result publishing tools.",
      highlights: [
        "Real-time leaderboard calculation across competing teams",
        "Instant searchable public results view optimized for mobile visitors",
        "Streamlined admin interface for verifying and publishing event scores",
      ],
    },
  },
  {
    id: "web-wizard2",
    slug: "wizard2",
    title: "Wizard2",
    category: "web",
    projectType: "Digital marketing agency demo",
    shortDescription:
      "An agency landing page built around bold typography, lime accents, and a rocket illustration.",
    thumbnail: "/images/projects/web/wizard2-desktop.webp",
    aspectRatio: "968 / 501",
    tools: ["HTML", "CSS", "JavaScript", "Responsive Design"],
    status: "completed",
    liveUrl: "https://wizard-demo-2.netlify.app/#",
    liveLabel: "View live demo",
    gallery: [
      {
        src: "/images/projects/web/wizard2-desktop.webp",
        alt: "Wizard2 digital marketing agency landing page with W2 Wizard2 logo, bold headline with lime underline, and dark rocket card",
      },
    ],
    caseStudy: {
      overview:
        "A high-contrast agency demo pairing clean editorial layout rules and oversized geometric headlines with neon-lime accents and interactive card states.",
      contribution:
        "UI composition, responsive typography scaling, custom badge and card micro-details, and front-end build.",
      highlights: [
        "Clean light surface contrasted with a dark central rocket card and neon-lime highlights",
        "Bold headline hierarchy accented with a custom hand-drawn lime underline stroke",
        "Responsive agency navigation bar and clear service conversion CTAs",
      ],
    },
  },

  // ---- Graphic Design (Ordered per brief) ----------------------------------
  {
    id: "graphic-01",
    slug: "sonaform",
    title: "Sonaform",
    category: "graphic",
    projectType: "Record Label Identity",
    conceptLabel: "Independent concept",
    shortDescription:
      "A groove-shaped S monogram for an electronic record label, applied to a vinyl sleeve, release poster, and digital icons.",
    thumbnail: "/images/projects/graphic/sonaform-identity-board.png",
    aspectRatio: "4 / 5",
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Brand Identity"],
    status: "completed",
    gallery: [
      {
        src: "/images/projects/graphic/sonaform-identity-board.png",
        alt: "Sonaform full identity board showing the groove-shaped S monogram, vinyl sleeve, release poster, and digital icons",
      },
    ],
    caseStudy: {
      overview:
        "An independent record label identity built around a geometric groove-shaped S monogram and a disciplined editorial grid.",
      contribution:
        "Monogram geometry, typography system, vinyl sleeve layout, release poster composition, and digital icon scaling.",
      highlights: [
        "Continuous groove-inspired S monogram with grid construction specs",
        "Consistent visual language across print sleeves, Signal Studies posters, and app icons",
        "High-contrast monochrome palette punctuated by cobalt accent signals",
      ],
    },
  },
  {
    id: "graphic-02",
    slug: "vari-type-foundry",
    title: "Vari Type Foundry",
    category: "graphic",
    projectType: "Wordmark Design",
    conceptLabel: "Independent concept",
    shortDescription:
      "A lowercase wordmark with a diamond dot over the “i”, presented as black ink on pistachio paper.",
    thumbnail: "/images/projects/graphic/vari-type-foundry.png",
    aspectRatio: "4 / 5",
    tools: ["Adobe Illustrator", "Typography", "Wordmark Design"],
    status: "completed",
    gallery: [
      {
        src: "/images/projects/graphic/vari-type-foundry.png",
        alt: "Vari Type Foundry pistachio proof sheet with lowercase wordmark and diamond i-dot",
      },
    ],
    caseStudy: {
      overview:
        "An independent foundry wordmark study pairing compact geometric counters with a sharp diamond accent above the lowercase “i”.",
      contribution:
        "Custom letterform drawing, optical spacing, pistachio proof-sheet direction, and dark reversal testing.",
    },
  },
  {
    id: "graphic-03",
    slug: "kadavu-ferry-service",
    title: "Kadavu Ferry Service",
    category: "graphic",
    projectType: "Transport Identity",
    conceptLabel: "Independent concept",
    shortDescription:
      "A kingfisher with a ferry silhouette inside its wing, applied to a yellow enamel sign and a printed ticket.",
    thumbnail: "/images/projects/graphic/kadavu-ferry-service.png",
    aspectRatio: "4 / 5",
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Wayfinding & Print"],
    status: "completed",
    gallery: [
      {
        src: "/images/projects/graphic/kadavu-ferry-service.png",
        alt: "Kadavu Ferry Service identity showing a kingfisher mark with a ferry silhouette on a yellow enamel sign and printed ticket",
      },
    ],
    caseStudy: {
      overview:
        "A regional water-transit identity uniting a diving kingfisher mark with a negative-space ferry silhouette in its wing.",
      contribution:
        "Emblem construction, signage hierarchy, enamel color pairing, and printed commuter ticket typography.",
    },
  },
  {
    id: "graphic-04",
    slug: "kuru-black-pepper",
    title: "KURU Black Pepper",
    category: "graphic",
    projectType: "Packaging Design",
    conceptLabel: "Independent concept",
    shortDescription:
      "A woodcut-style pepper vine printed in burgundy on a cream pouch, with the mark reversed on the matching hang tag.",
    thumbnail: "/images/projects/graphic/kuru-black-pepper.png",
    aspectRatio: "4 / 5",
    tools: ["Adobe Illustrator", "Adobe Photoshop", "Packaging Design"],
    status: "completed",
    gallery: [
      {
        src: "/images/projects/graphic/kuru-black-pepper.png",
        alt: "KURU Black Pepper cream stand pouch with burgundy woodcut pepper vine illustration and matching hang tag",
      },
    ],
    caseStudy: {
      overview:
        "Single-estate Malabar black pepper packaging grounded in tactile cream stock, deep burgundy woodcut illustration, and restrained label hierarchy.",
      contribution:
        "Woodcut botanical illustration, pouch typography, reversed hang-tag composition, and print finishing mockup.",
    },
  },

  // ---- Video Editing & Motion Graphics -------------------------------------
  {
    id: "video-01",
    slug: "minimalist-motion-graphics-1",
    title: "Minimalist Motion Graphics 1",
    category: "video",
    projectType: "Motion Graphics",
    shortDescription:
      "Minimal monochrome typography and glowing line-icon animation pacing a reflective short-form story.",
    thumbnail: "/images/projects/video/minimalist-motion-graphics-1.jpg",
    videoUrl: "/videos/minimalist-motion-graphics-1.mp4",
    aspectRatio: "9 / 16",
    duration: "0:09",
    tools: ["Adobe After Effects", "Motion Graphics"],
    status: "completed",
    caseStudy: {
      overview:
        "A short vertical motion-graphics study built with crisp black negative space, minimal iconography, and measured kinetic typography.",
      contribution:
        "Motion timing, vector icon animation, subtle glow compositing, and vertical 9:16 mastering.",
    },
  },
  {
    id: "video-02",
    slug: "spotlight-mindset-motion-study",
    title: "Spotlight Mindset — Motion Study",
    category: "video",
    projectType: "Motion Graphics",
    shortDescription:
      "Editorial collage and monochrome 3D spotlight transitions tracing tactical focus and split-frame movement.",
    thumbnail: "/images/projects/video/videoplayback.jpg",
    videoUrl: "/videos/videoplayback.mp4",
    aspectRatio: "9 / 16",
    duration: "0:14",
    tools: ["Adobe After Effects", "Adobe Premiere Pro", "Motion Graphics"],
    status: "completed",
    caseStudy: {
      overview:
        "A tactile vertical motion edit combining paper texture, architectural grid rules, and high-contrast monochrome transitions.",
      contribution:
        "Frame layout, masked transitions, speed-ramping curves, and sound-synced pacing.",
    },
  },
  {
    id: "video-03",
    slug: "minimal-orbital-ui-motion",
    title: "Orbital Dial — Clean UI Motion",
    category: "video",
    projectType: "Motion Graphics",
    shortDescription:
      "Clean light-mode motion piece pairing vector skyline silhouettes with rotating orbital rings and geometric brand dials.",
    thumbnail: "/images/projects/video/videoplayback-1.jpg",
    videoUrl: "/videos/videoplayback-1.mp4",
    aspectRatio: "9 / 16",
    duration: "0:10",
    tools: ["Adobe After Effects", "Motion Graphics"],
    status: "completed",
    caseStudy: {
      overview:
        "Minimalist UI motion study exploring rotational easing, radial dial transitions, and crisp light-canvas typography.",
      contribution:
        "Shape-layer choreography, radial easing curves, compositing, and mobile-first export.",
    },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const getProjectsByCategory = (category: ProjectCategory) =>
  projects.filter((p) => p.category === category);

/** Unselected web entries moved out of the public folder while keeping their files/copy available. */
export const draftWebProjects: Project[] = [
  {
    id: "web-02",
    slug: "web-project-02",
    title: "SINAN. — Interactive Creative Portfolio",
    category: "web",
    projectType: "Portfolio Website",
    shortDescription:
      "Interactive personal portfolio combining a WebGL2 ASCII horizon, 3D perspective tunnel, physical lanyard badge and curated work galleries.",
    thumbnail: "/images/projects/sinan-portfolio-web.jpg",
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "WebGL2"],
    status: "completed",
    gallery: [
      {
        src: "/images/projects/sinan-portfolio-web.jpg",
        alt: "SINAN. portfolio sky landing screen and navigation",
      },
    ],
    caseStudy: {
      overview:
        "Designed and engineered as a cohesive digital home for web development, graphic design and filmmaking work.",
      contribution:
        "Visual direction, custom shader and spring-physics interactions, responsive architecture and accessibility implementation.",
      highlights: [
        "Scroll-driven 3D perspective tunnel into an editorial sky landing screen",
        "Elastic typography and interactive hanging identity badge",
        "Category-specific showcase layouts for web, poster art and video",
      ],
    },
  },
  {
    id: "web-03",
    slug: "web-project-03",
    title: "Modern Architecture — Editorial Studio Concept",
    category: "web",
    projectType: "Web Interface Concept",
    shortDescription:
      "Architectural web interface concept pairing high-contrast serif typography with full-bleed photography and minimal navigation.",
    thumbnail: "/images/projects/modern-architecture-web.jpg",
    tools: ["HTML", "CSS", "JavaScript", "Responsive Design"],
    status: "completed",
    gallery: [
      {
        src: "/images/projects/modern-architecture-web.jpg",
        alt: "Modern Architecture hero concept screen",
      },
    ],
    caseStudy: {
      overview:
        "An interface exploration focused on calm architectural presentation, balanced whitespace and strong typographic hierarchy.",
      contribution:
        "Interface design, typographic pairing and responsive layout implementation.",
    },
  },
];

export const categoryLabel: Record<ProjectCategory, string> = {
  web: "Web Projects",
  graphic: "Graphic Design",
  video: "Video Editing",
};

export const statusLabel: Record<ProjectStatus, string> = {
  placeholder: "Placeholder",
  "in-progress": "In progress",
  completed: "Completed",
};
