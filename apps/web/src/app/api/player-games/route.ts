import { lookUpPlayerGames } from "@checkpoint-chess/chesscom";
import { chesscomResponse } from "@/lib/chesscom-response";

// Next.js: like app.get("/api/player-games") in Express. It runs on the server,
// which keeps the megabytes that chess.com can send away from the browser.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const input = {
    username: searchParams.get("username"),
    month: searchParams.get("month"),
  };
  return chesscomResponse(await lookUpPlayerGames(input, request.signal));
}
