import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

type SliderProps = Omit<
  ComponentProps<"input">,
  "aria-valuetext" | "onChange" | "type" | "value"
> & {
  min: number;
  max: number;
  value: number;
  /** The value in words, for screen readers. */
  valueText: string;
  onValueChange: (value: number) => void;
};

/**
 * Picks a number by dragging or with the arrow keys. Name it with a label,
 * aria-label or aria-labelledby.
 */
export function Slider({
  valueText,
  onValueChange,
  className,
  ...props
}: SliderProps) {
  return (
    <input
      type="range"
      aria-valuetext={valueText}
      onChange={(event) => onValueChange(event.currentTarget.valueAsNumber)}
      className={cn(
        "min-h-9 w-full cursor-pointer rounded-md accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background pointer-coarse:min-h-11",
        className,
      )}
      {...props}
    />
  );
}
