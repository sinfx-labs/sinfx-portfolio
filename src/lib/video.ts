export type ParsedVideo =
  | { kind: "file"; src: string }
  | { kind: "embed"; src: string; provider: "youtube" | "vimeo" };

/**
 * Only local files and verified YouTube / Vimeo URLs are accepted.
 * Anything else returns null (the page then shows no player instead of a broken one).
 */
export function parseVideo(url?: string): ParsedVideo | null {
  if (!url) return null;
  if (url.startsWith("/") && /\.(mp4|webm|ogg)$/i.test(url)) return { kind: "file", src: url };

  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^www\./, "");

  if (host === "youtu.be") {
    const id = u.pathname.slice(1);
    return /^[\w-]{6,20}$/.test(id)
      ? { kind: "embed", provider: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}` }
      : null;
  }
  if (host === "youtube.com" || host === "m.youtube.com") {
    const id = u.searchParams.get("v") ?? (u.pathname.startsWith("/embed/") ? u.pathname.split("/")[2] : null);
    return id && /^[\w-]{6,20}$/.test(id)
      ? { kind: "embed", provider: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}` }
      : null;
  }
  if (host === "vimeo.com") {
    const id = u.pathname.split("/").filter(Boolean)[0];
    return id && /^\d+$/.test(id)
      ? { kind: "embed", provider: "vimeo", src: `https://player.vimeo.com/video/${id}` }
      : null;
  }
  return null;
}
