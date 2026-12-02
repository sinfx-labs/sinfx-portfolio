"use client";

import { cn } from "@/lib/utils";

export interface Avatar {
  imageUrl: string;
  name?: string;
  profileUrl?: string;
}

export interface AvatarCirclesProps {
  className?: string;
  numPeople?: number;
  avatarUrls: Avatar[];
}

export function AvatarCircles({
  numPeople,
  className,
  avatarUrls,
}: AvatarCirclesProps) {
  if (avatarUrls.length === 0) return null;

  return (
    <div className={cn("z-10 flex -space-x-2.5 rtl:space-x-reverse", className)}>
      {avatarUrls.map((item, index) => {
        const label = item.name ? item.name : `Collaborator ${index + 1}`;
        const avatarImg = (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            className="size-10 rounded-full border-2 border-white bg-[#dbeafe] object-cover object-top shadow-[0_6px_16px_-4px_rgba(8,20,63,0.18)]"
            src={item.imageUrl}
            width={40}
            height={40}
            alt={label}
            loading="lazy"
            decoding="async"
          />
        );

        if (item.profileUrl) {
          return (
            <a
              key={`${item.imageUrl}-${index}`}
              href={item.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="relative inline-flex rounded-full transition-transform duration-200 hover:z-20 hover:-translate-y-0.5 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
            >
              {avatarImg}
            </a>
          );
        }

        return (
          <span key={`${item.imageUrl}-${index}`} className="relative inline-flex rounded-full">
            {avatarImg}
          </span>
        );
      })}
      {(numPeople ?? 0) > 0 && (
        <span
          aria-label={`Plus ${numPeople} more collaborators`}
          className="relative flex size-10 items-center justify-center rounded-full border-2 border-white bg-[#dbeafe] text-center font-sans text-xs font-bold text-[#08143F] shadow-[0_6px_16px_-4px_rgba(8,20,63,0.18)]"
        >
          +{numPeople}
        </span>
      )}
    </div>
  );
}

export default AvatarCircles;
