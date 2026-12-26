// Next.js: this file runs in the browser because its fields change a setting.
"use client";

import { Button } from "@checkpoint-chess/ui/components/button";
import { Slider } from "@checkpoint-chess/ui/components/slider";
import { useId } from "react";
import { useRatingLimits } from "../hooks/use-rating-limits";
import {
  fullStrengthPosition,
  positionToRating,
  RATING_STEP,
  ratingToPosition,
} from "../rating-scale";
import { useStrengthStore } from "../strength-store";
import { RatingInput } from "./rating-input";

/** Chooses the rating Stockfish plays at. */
export function RatingPicker() {
  const hintId = useId();
  const rating = useStrengthStore((state) => state.rating);
  const setRating = useStrengthStore((state) => state.setRating);
  const { limits, hasFailed } = useRatingLimits();

  if (hasFailed) {
    return (
      <div role="alert" className="flex flex-col gap-2 text-sm">
        <p className="text-destructive">Couldn't load Stockfish's ratings.</p>
        <Button
          variant="secondary"
          onClick={() => useStrengthStore.setState({ hasLimitsFailed: false })}
        >
          Try again
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2 text-sm">
      {limits ? (
        <div className="flex items-center gap-4">
          <Slider
            aria-label="Stockfish rating"
            aria-describedby={hintId}
            min={limits.min}
            max={fullStrengthPosition(limits)}
            step={RATING_STEP}
            value={ratingToPosition(rating, limits)}
            valueText={rating === null ? "Full strength" : `About ${rating}`}
            onValueChange={(position) =>
              setRating(positionToRating(position, limits))
            }
          />
          <RatingInput
            aria-label="Type a Stockfish rating"
            aria-describedby={hintId}
            className="w-20"
            rating={rating}
            limits={limits}
            onRatingChange={setRating}
          />
        </div>
      ) : (
        <p role="status" className="text-muted-foreground">
          Loading ratings
        </p>
      )}
      <p id={hintId} className="text-muted-foreground">
        Ratings are approximate. Leave the box empty for full strength.
      </p>
    </div>
  );
}
