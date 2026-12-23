import { Board, PieceCredit } from "@/features/board";

// Next.js: app/page.tsx is the "/" route. It renders on the server by default.
export default function HomePage() {
  return (
    <div className="flex h-dvh flex-col gap-2 p-4">
      <main className="min-h-0 flex-1">
        <h1 className="sr-only">Chess Chat</h1>
        <Board />
      </main>
      <footer className="text-center">
        <PieceCredit />
      </footer>
    </div>
  );
}
