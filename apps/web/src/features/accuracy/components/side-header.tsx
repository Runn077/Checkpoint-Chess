// Next.js: this file runs in the browser because it follows the game.
"use client";

import { useSideNames } from "@/features/board";
import { useAnalyzedGame } from "../hooks/use-analyzed-game";
import { SideRow } from "./side-row";

/** Says why the numbers below don't cover the whole game. */
const STATUS_WORDS = {
  complete: null,
  analyzing: "Analyzing",
  failed: "Incomplete",
};

const SWATCHES = {
  White: "bg-foreground",
  Black: "bg-secondary",
};

/** Names the sides above their numbers. Without any moves it shows nothing. */
export function SideHeader() {
  const game = useAnalyzedGame();
  const names = useSideNames();
  if (!game) return null;

  return (
    <SideRow
      heading={
        <p className="text-muted-foreground">{STATUS_WORDS[game.status]}</p>
      }
    >
      <SideName color="White" name={names.white} />
      <SideName color="Black" name={names.black} />
    </SideRow>
  );
}

type SideNameProps = {
  color: keyof typeof SWATCHES;
  name: string;
};

/** The dot keeps it clear which color someone had. */
function SideName({ color, name }: SideNameProps) {
  const description = name === color ? color : `${color}: ${name}`;
  return (
    <p title={description} className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        className={`size-3 shrink-0 rounded-full border border-input ${SWATCHES[color]}`}
      />
      <span className="sr-only">{description}</span>
      <span aria-hidden="true" className="truncate">
        {name}
      </span>
    </p>
  );
}
