import type { ReactNode } from "react";
import { EmptyOpeningCard } from "./opening-card";

type CardGridProps = {
  /** List items with a card each. */
  children: ReactNode;
  /** How many cards are still to come. */
  emptyCount?: number;
};

/** Cards in one to three columns. */
export function CardGrid({ children, emptyCount = 0 }: CardGridProps) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {children}
      {Array.from({ length: emptyCount }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: they are all the same.
        <li key={index} aria-hidden="true">
          <EmptyOpeningCard />
        </li>
      ))}
    </ul>
  );
}
