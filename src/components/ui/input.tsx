import * as React from "react";
import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-base text-neutral-950 placeholder:text-neutral-400 transition-colors focus-visible:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--accent)] aria-[invalid=true]:border-red-600 disabled:cursor-not-allowed disabled:opacity-60";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldBase, className)} {...props} />;
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-36 resize-y", className)} {...props} />;
}

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    // eslint-disable-next-line jsx-a11y/label-has-associated-control
    <label className={cn("mb-2 block text-sm font-medium text-neutral-800", className)} {...props} />
  );
}

export { Input, Textarea, Label };
