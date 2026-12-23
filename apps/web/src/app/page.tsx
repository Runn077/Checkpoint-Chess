import { Board } from "@/features/board";

// Next.js: app/page.tsx is the "/" route. It renders on the server by default.
export default function HomePage() {
  return (
    <main className="h-dvh p-4">
      <h1 className="sr-only">Chess Chat</h1>
      <Board />
    </main>
  );
}
