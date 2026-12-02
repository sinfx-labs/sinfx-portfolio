import { Reveal, SectionHeading } from "@/components/reveal";
import { journey } from "@/data/site-config";

export default function JourneySection() {
  return (
    <section id="journey" className="scroll-mt-16 bg-neutral-950 py-28 text-white sm:py-36">
      <div className="container-x">
        <SectionHeading
          dark
          index="05"
          eyebrow="My Journey"
          title="The Journey So Far."
          subtitle="Still being written. Here is how it has unfolded and where my curiosity is heading."
        />

        <ol className="relative mt-20 grid gap-x-16 gap-y-12 md:grid-cols-2">
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 top-0 hidden w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/20 to-transparent md:block"
          />
          {journey.map((j, i) => (
            <li key={j.title} className={i % 2 === 1 ? "md:translate-y-16" : ""}>
              <Reveal delay={0.05 * (i % 2)}>
                <div className="group relative rounded-3xl border border-white/10 bg-white/[0.03] p-8 transition-colors duration-300 hover:border-blue-400/50 hover:bg-white/[0.06]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs uppercase tracking-[0.25em] text-blue-400">
                      {String(i + 1).padStart(2, "0")}
                      {j.period ? ` · ${j.period}` : ""}
                    </span>
                    {j.ongoing ? (
                      <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/40 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-blue-300">
                        <span className="size-1.5 animate-pulse rounded-full bg-blue-400" aria-hidden="true" />
                        Ongoing
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-5 font-display text-3xl uppercase tracking-tight">{j.title}</h3>
                  <p className="mt-3 leading-relaxed text-neutral-400">{j.description}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        {/* spacing for the staggered right column */}
        <div className="hidden h-16 md:block" aria-hidden="true" />
      </div>
    </section>
  );
}
