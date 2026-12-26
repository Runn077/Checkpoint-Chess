// Next.js: this file runs in the browser because the menu opens and closes.
"use client";

import { IconButton } from "@checkpoint-chess/ui/components/icon-button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@checkpoint-chess/ui/components/popover";
import { Settings } from "lucide-react";
import type { ReactNode } from "react";

const LABEL = "Options";

type OptionsMenuProps = {
  /** The options of each feature, from top to bottom. */
  children: ReactNode;
};

/** A button that opens the options. It doesn't know what they are. */
export function OptionsMenu({ children }: OptionsMenuProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton label={LABEL} icon={<Settings className="size-4" />} />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        aria-label={LABEL}
        className="flex flex-col gap-4"
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
