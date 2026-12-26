// Next.js: this file runs in the browser because it follows the address.
"use client";

import { usePathname } from "next/navigation";
import { Activity, type ReactNode } from "react";

type KeepMountedProps = {
  /** The address where the children show. */
  path: string;
  children: ReactNode;
};

/**
 * Hides its children on every other page instead of removing them. React's
 * Activity keeps what they remember, such as the chat, but stops their effects,
 * so the board's shortcuts and Stockfish rest meanwhile.
 */
export function KeepMounted({ path, children }: KeepMountedProps) {
  const isShown = usePathname() === path;
  return <Activity mode={isShown ? "visible" : "hidden"}>{children}</Activity>;
}
