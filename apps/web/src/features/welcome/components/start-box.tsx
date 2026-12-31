import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";

type StartBoxProps = Omit<ComponentProps<"button">, "children"> & {
  icon: LucideIcon;
  label: string;
  /** What to expect, in a few words. */
  hint: string;
  /** Makes it a link to another page. Without it, it's a button. */
  href?: string;
};

const BOX_CLASSES =
  "flex w-full items-center gap-4 rounded-md border border-border px-4 py-2 text-left outline-none transition-colors duration-150 ease-out hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";

/** One way to start. It passes other props on, so it can open a popover. */
export function StartBox({
  icon: Icon,
  label,
  hint,
  href,
  ...buttonProps
}: StartBoxProps) {
  const content = (
    <>
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      <span className="flex min-w-0 flex-col">
        <span className="font-medium text-sm">{label}</span>
        <span className="text-muted-foreground text-sm">{hint}</span>
      </span>
    </>
  );
  if (href) {
    return (
      <Link href={href} className={BOX_CLASSES}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={BOX_CLASSES} {...buttonProps}>
      {content}
    </button>
  );
}
