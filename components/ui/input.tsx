import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-md border bg-surface px-3 text-sm text-foreground shadow-sm placeholder:text-muted disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}