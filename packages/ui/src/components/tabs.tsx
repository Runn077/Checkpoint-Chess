// Next.js: this file runs in the browser because tabs switch on a click.
"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import type { ComponentProps, MouseEvent } from "react";
import { cn } from "../lib/cn";

export const Tabs = TabsPrimitive.Root;

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn("flex border-border border-b px-2", className)}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      onClick={releaseFocus}
      className={cn(
        "-mb-px min-h-11 rounded-md border-transparent border-b-2 px-3 font-medium text-muted-foreground text-sm outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=active]:rounded-b-none data-[state=active]:border-primary data-[state=active]:text-foreground motion-reduce:transition-none sm:px-4",
        className,
      )}
      {...props}
    />
  );
}

/** With forceMount, a tab that isn't selected keeps its state while hidden. */
export function TabsContent({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn(
        "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=inactive]:hidden",
        className,
      )}
      {...props}
    />
  );
}

/**
 * A focused tab uses the arrow keys to switch tabs. After a click the page
 * gets them back for its own shortcuts. Keyboard clicks have no detail.
 */
function releaseFocus(event: MouseEvent<HTMLButtonElement>) {
  if (event.detail > 0) event.currentTarget.blur();
}
