// Next.js: this file runs in the browser because it follows what is typed.
"use client";

import { Input } from "@checkpoint-chess/ui/components/input";
import { type ComponentProps, useState } from "react";
import { nearestRating, ratingInRange } from "../typed-rating";
import type { Rating, RatingLimits } from "../uci";

const NOT_DIGITS = /\D/g;

type RatingInputProps = Omit<
  ComponentProps<typeof Input>,
  "inputMode" | "onBlur" | "onChange" | "onKeyDown" | "placeholder" | "value"
> & {
  rating: Rating;
  limits: RatingLimits;
  onRatingChange: (rating: Rating) => void;
};

/** A box to type a rating in. Empty means full strength. */
export function RatingInput({
  rating,
  limits,
  onRatingChange,
  ...props
}: RatingInputProps) {
  // What is being typed, which may not be a usable rating yet. Null otherwise.
  const [draft, setDraft] = useState<string | null>(null);

  function handleType(text: string) {
    const digits = text.replace(NOT_DIGITS, "");
    setDraft(digits);
    // Used right away, so the slider follows while typing.
    const typed = ratingInRange(digits, limits);
    if (typed !== null) onRatingChange(typed);
  }

  function finishTyping() {
    if (draft === null) return;
    onRatingChange(nearestRating(draft, limits));
    setDraft(null);
  }

  return (
    <Input
      inputMode="numeric"
      autoComplete="off"
      placeholder="Full"
      value={draft ?? rating ?? ""}
      onChange={(event) => handleType(event.currentTarget.value)}
      onBlur={finishTyping}
      onKeyDown={(event) => {
        if (event.key === "Enter") finishTyping();
      }}
      {...props}
    />
  );
}
