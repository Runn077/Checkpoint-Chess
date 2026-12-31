import type { Metadata } from "next";
import { Navbar } from "@/lib/navbar";
import { PlayerScreen } from "@/lib/player-screen";
import { SourceLine } from "@/lib/source-line";

// Next.js: PageProps is generated from the folder names. The folder [username]
// is like :username in an Express route, so /player/anna gives "anna".
type PlayerPageProps = PageProps<"/player/[username]">;

// Next.js: like the metadata in layout.tsx, for a title that depends on the
// address.
export async function generateMetadata({
  params,
}: PlayerPageProps): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `${username} · Checkpoint Chess`,
    description: `Recent chess.com games of ${username}, ready to analyze.`,
  };
}

export default async function PlayerPage({ params }: PlayerPageProps) {
  const { username } = await params;
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar username={username} />
      <main className="mx-auto w-full flex-1 max-w-2xl p-4">
        <PlayerScreen username={username} />
      </main>
      <footer className="px-4 pb-4">
        <SourceLine />
      </footer>
    </div>
  );
}
