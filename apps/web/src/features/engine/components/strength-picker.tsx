// Next.js: this file runs in the browser because the picker changes a setting.
"use client";

import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { useId } from "react";
import { LEVEL_LABELS } from "../level-labels";
import { LEVEL_SETTINGS, LEVELS } from "../levels";
import { useStrengthStore } from "../strength-store";
import { RatingPicker } from "./rating-picker";

/** The choice that uses a rating instead of a level. */
const RATING = "rating";

const OPTIONS = [
  ...LEVELS.map((level) => ({ value: level, label: LEVEL_LABELS[level].name })),
  { value: RATING, label: "Rating" },
] as const;

/** Chooses how strong Stockfish plays: an easier level, or a rating. */
export function StrengthPicker() {
  const labelId = useId();
  const level = useStrengthStore((state) => state.level);
  const setLevel = useStrengthStore((state) => state.setLevel);

  return (
    <div className="flex flex-col gap-2 text-sm">
      <span id={labelId} className="font-medium">
        Stockfish strength
      </span>
      <SegmentedControl
        aria-labelledby={labelId}
        options={OPTIONS}
        value={level ?? RATING}
        onValueChange={(value) => setLevel(value === RATING ? null : value)}
      />
      {/* Both share one grid cell, so switching doesn't move the options. It has
          no width of its own, so the text wraps instead of widening them. */}
      <div className="grid w-0 min-w-full *:col-start-1 *:row-start-1">
        <div className={level === null ? undefined : "invisible"}>
          <RatingPicker />
        </div>
        {level !== null && (
          <p role="status" className="text-muted-foreground">
            About {LEVEL_SETTINGS[level].approximateRating} Elo.{" "}
            {LEVEL_LABELS[level].description}
          </p>
        )}
      </div>
    </div>
  );
}
