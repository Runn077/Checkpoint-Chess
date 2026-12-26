import { lookUpPlayerMonths } from "@checkpoint-chess/chesscom";
import { chesscomResponse } from "@/lib/chesscom-response";

// Next.js: like app.get("/api/player-months") in Express. The page asks this
// first, then asks /api/player-games for one month after another.
export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username");
  return chesscomResponse(await lookUpPlayerMonths(username, request.signal));
}
