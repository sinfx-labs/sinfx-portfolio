import { Icon } from "@/components/icons";
import { activeSocials } from "@/data/site-config";
import { cn } from "@/lib/utils";

/** Renders only socials that have a real URL configured — never a dead link. */
export default function SocialLinks({ className, itemClassName }: { className?: string; itemClassName?: string }) {
  if (activeSocials.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-3", className)}>
      {activeSocials.map((s) => (
        <li key={s.key}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.label} (opens in a new tab)`}
            data-cursor-label="Visit Profile"
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full border border-current/25 transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white",
              itemClassName,
            )}
          >
            <Icon name={s.key} className="size-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
