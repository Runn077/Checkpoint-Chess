// Next.js: this file runs in the browser because a popover opens and closes.
"use client";

import { Popover as PopoverPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

/** Keeps the popover off its trigger and off the edges of the window. */
const TRIGGER_GAP_PX = 8;
const WINDOW_GAP_PX = 16;

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
/** Put it around what the popover should line up with, if not the trigger. */
export const PopoverAnchor = PopoverPrimitive.Anchor;
/** Put it around a button inside the popover that should also close it. */
export const PopoverClose = PopoverPrimitive.Close;

export function PopoverContent({
  className,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        sideOffset={TRIGGER_GAP_PX}
        collisionPadding={WINDOW_GAP_PX}
        className={cn(
          "z-50 max-h-(--radix-popover-content-available-height) overflow-y-auto rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-lg outline-none transition-opacity duration-150 ease-out motion-reduce:transition-none starting:opacity-0",
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
