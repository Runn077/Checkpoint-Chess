// Next.js: app/page.tsx is the "/" route. It renders on the server by default.
export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-2 p-4 text-center">
      <h1 className="font-semibold text-2xl">Chess Chat</h1>
      <p className="text-muted-foreground">
        The board and chat will appear here.
      </p>
    </main>
  );
}
