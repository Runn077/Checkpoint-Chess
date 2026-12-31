import { SOURCE_URL } from "./paths";

/** Says who the app isn't from, and leads to its source code and licenses. */
export function SourceLine() {
  return (
    <p className="text-center text-muted-foreground text-xs">
      Not affiliated with Chess.com ·{" "}
      {/* A new tab, because leaving the app would lose the open game. */}
      <a
        href={SOURCE_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center rounded-md underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
      >
        Source and licenses
      </a>
    </p>
  );
}
