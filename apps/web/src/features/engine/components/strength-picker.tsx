// Next.js: this file runs in the browser because its fields change a setting.
"use client";

import { Button } from "@chess-chat/ui/components/button";
import { Slider } from "@chess-chat/ui/components/slider";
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

/** Chooses how strong Stockfish plays. */
export function StrengthPicker() {
  const sliderId = useId();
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
      <div className="flex min-h-9 items-center justify-between gap-2">
        <label htmlFor={sliderId} className="font-medium">
          Stockfish rating
        </label>
        {limits && (
          <RatingInput
            aria-label="Type a Stockfish rating"
            aria-describedby={hintId}
            className="w-20"
            rating={rating}
            limits={limits}
            onRatingChange={setRating}
          />
        )}
      </div>
      {limits ? (
        <Slider
          id={sliderId}
          min={limits.min}
          max={fullStrengthPosition(limits)}
          step={RATING_STEP}
          value={ratingToPosition(rating, limits)}
          valueText={rating === null ? "Full strength" : `About ${rating}`}
          onValueChange={(position) =>
            setRating(positionToRating(position, limits))
          }
        />
      ) : (
        <p role="status" className="text-muted-foreground">
          Loading ratings
        </p>
      )}
      {/* No width of its own, so it wraps instead of widening the options. */}
      <p id={hintId} className="w-0 min-w-full text-muted-foreground">
        Ratings are approximate. Leave the box empty for full strength.
      </p>
    </div>
  );
}
