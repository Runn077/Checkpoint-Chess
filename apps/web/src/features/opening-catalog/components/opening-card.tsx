import type { OpeningGroup } from "@checkpoint-chess/chess-core";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { LineBoard, LineBoardFrame } from "@/features/board";
import { countWords } from "@/features/move-stats";
import { lineWords } from "../line-words";

type OpeningCardProps = {
  opening: OpeningGroup & {
    /** Left out if unknown. */
    gameCount?: number;
  };
  /** The side at the bottom of the board. */
  side: ComponentProps<typeof LineBoard>["side"];
  /** Where selecting it leads. Without it, the card is only to look at. */
  href?: string;
};

/** An opening or a variation: its position, name, moves and popularity. */
export function OpeningCard({ opening, side, href }: OpeningCardProps) {
  const { name, moves, gameCount } = opening;
  const content = (
    <>
      <LineBoard line={moves.join(" ")} side={side} />
      <span className="flex min-w-0 flex-col gap-1">
        <span className="font-medium">{name}</span>
        <span className="font-mono text-muted-foreground text-xs">
          {lineWords(moves)}
        </span>
        {gameCount !== undefined && (
          <span className="text-muted-foreground text-xs">
            {countWords(gameCount)}
          </span>
        )}
      </span>
    </>
  );
  if (!href) return <CardFrame>{content}</CardFrame>;
  return (
    <Link
      href={href}
      className="block h-full rounded-md outline-none transition-colors duration-150 ease-out hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
    >
      <CardFrame>{content}</CardFrame>
    </Link>
  );
}

/** Keeps the place of a card that is still being looked up. */
export function EmptyOpeningCard() {
  return (
    <CardFrame>
      <LineBoardFrame />
    </CardFrame>
  );
}

function CardFrame({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-full gap-3 rounded-md border border-border p-3 text-sm">
      {children}
    </span>
  );
}
