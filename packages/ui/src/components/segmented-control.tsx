import { type ComponentProps, useId } from "react";
import { cn } from "../lib/cn";

type SegmentedControlProps<Value extends string> = Omit<
  ComponentProps<"fieldset">,
  "children" | "onChange"
> & {
  options: readonly { value: Value; label: string }[];
  value: Value;
  onValueChange: (value: Value) => void;
};

/**
 * A row of options where one is always selected. Name it with aria-label or
 * aria-labelledby. They are radio buttons, so the arrow keys work.
 */
export function SegmentedControl<Value extends string>({
  options,
  value,
  onValueChange,
  className,
  ...props
}: SegmentedControlProps<Value>) {
  const name = useId();

  return (
    <fieldset
      className={cn("flex rounded-md bg-secondary", className)}
      {...props}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="relative inline-flex min-h-9 cursor-pointer items-center justify-center rounded-md px-2 font-medium text-secondary-foreground text-sm transition-colors duration-150 ease-out has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background motion-reduce:transition-none sm:px-3 pointer-coarse:min-h-11 pointer-coarse:min-w-11"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onValueChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
