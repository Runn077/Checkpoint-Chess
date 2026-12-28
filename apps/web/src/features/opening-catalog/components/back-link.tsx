import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type BackLinkProps = {
  href: string;
  /** Names the page it leads to. */
  children: string;
};

/** Leads one level up in the openings. */
export function BackLink({ href, children }: BackLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-8 items-center gap-2 self-start rounded-md text-muted-foreground text-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
    >
      <ArrowLeft className="size-4" />
      {children}
    </Link>
  );
}
