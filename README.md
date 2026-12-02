# SINAN. — Personal Portfolio

Next.js (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn-style UI · Framer Motion + Motion · Lucide.

A cinematic tunnel intro that dissolves into an editorial portrait landing page, followed by About, Skills,
Featured Projects (interactive glass folders), Experience, Journey, Contact and Footer. Every project has its own
page at `/projects/[slug]`.

> **Status: written but not compiled.** This project was authored in an environment with no network access, so
> `npm install`, `npm run build` and a browser test were **not run**. Run the commands below once; if anything
> fails, the error will point at a specific file — see "If the build fails".

---

## 1. Run locally

```bash
npm install
cp .env.example .env.local     # optional for dev; see section 5
npm run dev                    # http://localhost:3000
npm run build && npm start     # production check
npm run lint                   # ESLint (kept separate from the build on purpose)
```

Requires Node.js 18.18+ (20 or 22 recommended).

## 2. Replace the placeholders (what only you can supply)

| What | Where | Notes |
| --- | --- | --- |
| **Your portrait** | `public/images/portrait.png` | Currently a neutral **silhouette placeholder**. See "Portrait workflow". |
| **Reference check** | `docs/landing-reference.png` | The supplied screenshot, kept for comparison. |
| **Tunnel card images** | `public/images/tunnel/tunnel-01.jpg … tunnel-09.jpg` | Generated placeholders (web, design, film, tech, digital). Replace files, keep filenames — or edit titles/paths in `TUNNEL_IMAGES` in `src/components/ui/perspective-tunnel-hero.tsx`. Portrait 4:5 works best (e.g. 800×1000). |
| **15 projects** | `src/data/projects.ts` | All are labelled **Placeholder**. Edit title, description, tools, thumbnail, gallery, links, caseStudy, then set `status: "completed"`. |
| **Project images** | `public/images/projects/` | Placeholders are `web-/design-/video-placeholder-a/b.jpg`. |
| **Videos** | `public/videos/` + `videoUrl` | Use `"/videos/name.mp4"` or a YouTube/Vimeo URL (only those hosts are accepted). |
| **Email + social links** | `.env.local` / Vercel env vars | `NEXT_PUBLIC_EMAIL`, `NEXT_PUBLIC_GITHUB_URL`, `NEXT_PUBLIC_LINKEDIN_URL`, `NEXT_PUBLIC_INSTAGRAM_URL`. Blank = hidden (never a dead link). |
| **Production domain** | `NEXT_PUBLIC_SITE_URL` | Enables canonical URLs, absolute OG URLs and the sitemap host. |
| **Experience / Journey details** | `src/data/site-config.ts` | Add `period` / `organisation` when you want dates shown. Nothing is invented. |
| **Social share image** | `public/og.png` (1200×630) | Generated placeholder with your name and tagline. |

### Portrait workflow (important)

The landing screen needs a **transparent-background PNG** so the giant `SINAN` lettering sits *behind* you.
If your photo has a background, it will show as a rectangle — remove it first:

1. Remove the background with remove.bg, Photoshop "Remove Background", Canva, or `pip install rembg && rembg i in.jpg out.png`.
2. Crop from the top of the head to about the chest/waist, so the bottom edge of the image is the bottom of your body.
3. Export as PNG (~1200×1600, 3:4 works best; other ratios are fine — the image keeps its natural proportions).
4. Save as `public/images/portrait.png`. No code changes needed.

## 3. How the key pieces work

**Hero (`portfolio-hero.tsx`)** — one tall section (`420svh`) with a sticky viewport. `useScroll` → `useSpring` produces a
single progress value that drives: camera travel through the tunnel (0–0.68), background shifting from black to light
gray (0.5–0.78), the tunnel fading while `SINAN` + portrait scale in (0.58–0.9), and the supporting text and nav (0.82–0.94).
Native scrolling is never intercepted: wheel, trackpad, keyboard and touch work, and scrolling up reverses it.
With `prefers-reduced-motion`, the tunnel is skipped and the finished landing screen shows immediately.

**Changes to the three supplied components** (core visuals preserved):
- `perspective-tunnel-hero.tsx` — removed the `wheel` listener that called `preventDefault()` (it trapped visitors).
  The scene now takes a `progress` MotionValue; the default export is a self-contained scroll-driven version.
  Copy changed to "WELCOME TO MY WORLD." / "Where creativity meets technology."; indigo → electric blue; local images.
- `cursor.tsx` — API unchanged (`CursorProvider`, `Cursor`, `CursorFollow`, `useCursor`). Fixed the CSS-transform vs
  Motion-`scale` conflict (position now uses Motion `x/y`, centring on an inner wrapper), added `target="window"` for
  viewport-correct tracking while scrolling, size-aware `CursorFollow` alignment, no fly-in from the corner, and
  guaranteed cleanup of the native-cursor style.
- `glass-folder-cards.tsx` — `MAX_VISIBLE = 4` was a hard cap that hid the fifth project. It is now a `maxVisible`
  prop (default **5**). Added `cursorLabel` / `fileCursorLabel` props (emit `data-cursor-label`), and `onFileSelect`
  now also receives the click event so links can use client-side routing. Every folder additionally has an
  always-visible "All 5 projects" list, so every project is reachable without hover.

**Cursor labels** — `src/components/portfolio-cursor.tsx`. Add `data-cursor-label="Whatever"` to any element.
Defaults: Explore · Open Folder · View Project · View Design · Watch Video · Let's Talk · Visit Profile · Scroll Down.
Only active on `(hover: hover) and (pointer: fine)` devices; touch keeps the native cursor; text fields keep the I-beam.

## 4. Project pages

- **Web**: screenshots (lightbox), tech stack, live demo / source links when provided.
- **Graphic Design**: gallery with keyboard-accessible lightbox (Esc closes, ← → navigate, focus trapped/restored).
- **Video Editing**: a real `<video controls>` for local files or a privacy-friendly YouTube/Vimeo embed. With no video
  set, it shows the thumbnail and a note — never a fake play button.
- Placeholder projects are `noindex` and excluded from `sitemap.xml` until their status changes.

## 5. Contact form (server-side)

`/api/contact` sends mail through the [Resend](https://resend.com) REST API (no extra npm dependency).

1. Create a Resend API key. Verify a sending domain (for quick tests Resend allows `onboarding@resend.dev`).
2. Set these env vars (locally in `.env.local`, on Vercel under Project → Settings → Environment Variables):
   ```
   RESEND_API_KEY=re_xxx
   CONTACT_TO_EMAIL=you@example.com
   CONTACT_FROM_EMAIL="Portfolio <contact@yourdomain.com>"
   ```
3. Redeploy.

Until all three are set the form shows a clearly labelled **"not configured"** state with a disabled button — it never
fakes success. Protections: shared client+server validation, honeypot field, minimum-time-to-submit check,
same-origin check, and a best-effort per-IP rate limit (in-memory, per serverless instance; for stronger limits add
Vercel WAF rules or Upstash). Control characters are stripped to prevent header injection.

## 6. Deploy to Vercel

1. Push the project to GitHub/GitLab/Bitbucket.
2. In Vercel: **Add New → Project →** import the repo. Framework preset: **Next.js** (auto-detected). No build overrides needed.
3. Add the environment variables from `.env.example` (at minimum `NEXT_PUBLIC_SITE_URL` and the contact vars).
4. Deploy. Then add your custom domain and update `NEXT_PUBLIC_SITE_URL` to match.

CLI alternative: `npm i -g vercel && vercel --prod`.

## 7. File map

```
src/
  app/            layout, page, projects/[slug], api/contact, sitemap, robots, icon.svg, not-found
  components/     hero, landing-portrait, navbar, sections, project gallery, footer, cursor wrapper
    ui/           cursor.tsx · perspective-tunnel-hero.tsx · glass-folder-cards.tsx · button/input (shadcn style)
  data/           site-config.ts (all copy) · projects.ts (15 entries)
  lib/            utils.ts · validation.ts · video.ts
public/           images/portrait.png · images/tunnel/ · images/projects/ · videos/ · og.png
docs/             landing-reference.png
```

## 8. If the build fails

Since nothing here was compiled, expect the possibility of small type or version issues. Send the exact error
message and file name. Likely spots: Motion/Framer Motion typings (`useTransform` signatures), `inert` on
`motion.header` in `navbar.tsx`, and `ref` props in `cursor.tsx` (written for React 19 / `@types/react` 19).
`next.config.ts` sets `eslint.ignoreDuringBuilds` so lint never blocks a deploy; TypeScript errors still do.

## 9. Pre-launch checklist

- [ ] Real portrait with transparent background
- [ ] Real project entries (15) + images/videos; statuses updated
- [ ] Email + GitHub + LinkedIn + Instagram URLs
- [ ] Contact env vars set; send a test message
- [ ] `NEXT_PUBLIC_SITE_URL` set to the live domain
- [ ] Replace generated `public/og.png` with a designed share image (optional)
- [ ] Test on a real phone and in a reduced-motion setting
