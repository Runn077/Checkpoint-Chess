import { parseMoveStatsRequest } from "@checkpoint-chess/lichess";
import {
  findSavedMoveStats,
  MOVE_STATS_LIFETIME_SECONDS,
} from "@/lib/find-saved-move-stats";
import { problemResponse } from "@/lib/problem-response";
import { visitorOf } from "@/lib/visitor-limit";

const HTTP_BAD_REQUEST = 400;

// Next.js: like app.get("/api/move-stats") in Express. It runs only on the
// server, so the Lichess token never reaches the browser.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lookup = parseMoveStatsRequest(searchParams);
  if (!lookup.ok) {
    return new Response(lookup.error, { status: HTTP_BAD_REQUEST });
  }

  const stats = await findSavedMoveStats(lookup.value, {
    visitor: visitorOf(request),
    abortSignal: request.signal,
  });
  if (!stats.ok) return problemResponse(stats.problem);
  return Response.json(stats.value, {
    headers: {
      // The browser keeps its own copy, so it doesn't even ask our server.
      "Cache-Control": `public, max-age=${MOVE_STATS_LIFETIME_SECONDS}`,
    },
  });
}
