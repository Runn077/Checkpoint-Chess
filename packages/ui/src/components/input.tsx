import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

/** A text field with one line. */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "min-h-9 w-full rounded-md border border-input bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11",
        className,
      )}
      {...props}
    />
  );
}
