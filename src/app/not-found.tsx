import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-svh flex-col items-center justify-center bg-[var(--background)] px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--accent)]">404</p>
      <h1 className="mt-4 font-display text-7xl uppercase sm:text-9xl">Lost in the tunnel.</h1>
      <p className="mt-6 text-lg text-neutral-600">That page doesn&apos;t exist.</p>
      <Link href="/" className="mt-10 rounded-full bg-neutral-950 px-8 py-3 font-medium text-white hover:bg-[var(--accent)]">
        Back home
      </Link>
    </main>
  );
}
