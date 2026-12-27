import type { ReactNode } from "react";

/** Holds what a tab shows about the game, and scrolls where it doesn't fit. */
export function TabArea({ children }: { children: ReactNode }) {
  return (
    // The padding keeps the current move out from under the game graph, which
    // stays at the top while the rest scrolls.
    <div className="flex size-full scroll-pt-24 flex-col overflow-y-auto">
      {children}
    </div>
  );
}
