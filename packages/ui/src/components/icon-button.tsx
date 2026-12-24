import type { ComponentProps, ReactNode } from "react";
import { Button } from "./button";

type IconButtonProps = Omit<
  ComponentProps<typeof Button>,
  "aria-label" | "children" | "size" | "title" | "variant"
> & {
  /** What the button does. Shown as a tooltip and read by screen readers. */
  label: string;
  icon: ReactNode;
};

/** A button with only an icon, so it always needs a label. */
export function IconButton({ label, icon, ...props }: IconButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      {...props}
    >
      {icon}
    </Button>
  );
}
