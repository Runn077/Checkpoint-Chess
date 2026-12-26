import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

type SelectProps<Value extends string | number> = Omit<
  ComponentProps<"select">,
  "children" | "multiple" | "onChange" | "value"
> & {
  options: readonly { value: Value; label: string }[];
  value: Value;
  onValueChange: (value: Value) => void;
};

/**
 * A small menu to pick one option from many. It is the browser's own, so phones
 * show their usual picker. Name it with a label, aria-label or aria-labelledby.
 */
export function Select<Value extends string | number>({
  options,
  value,
  onValueChange,
  className,
  ...props
}: SelectProps<Value>) {
  function selectOption(index: number) {
    const option = options[index];
    if (option) onValueChange(option.value);
  }

  return (
    <select
      value={value}
      onChange={(event) => selectOption(event.currentTarget.selectedIndex)}
      className={cn(
        // Phones zoom in on a field with smaller text than text-base.
        "min-h-8 cursor-pointer rounded-md border border-input bg-card px-1 text-foreground text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11 pointer-coarse:text-base",
        className,
      )}
      {...props}
    >
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          className="bg-popover text-popover-foreground"
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}
