const ARTIST_URL = "https://commons.wikimedia.org/wiki/User:Cburnett";
const LICENSE_URL = "https://creativecommons.org/licenses/by-sa/3.0/";

/** The license of the piece images requires this credit wherever they are shown. */
export function PieceCredit() {
  return (
    <p className="text-muted-foreground text-xs">
      Chess pieces by <CreditLink href={ARTIST_URL}>Cburnett</CreditLink>,{" "}
      <CreditLink href={LICENSE_URL}>CC BY-SA 3.0</CreditLink>, via
      react-chessboard
    </p>
  );
}

function CreditLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className="rounded-sm underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </a>
  );
}
