import {
  lookUpMoveStats,
  parseMoveStatsRequest,
} from "@checkpoint-chess/lichess";

const HTTP_BAD_REQUEST = 400;
const HTTP_SERVICE_UNAVAILABLE = 503;

/** The numbers barely change, so the browser can reuse an answer for a month. */
const CACHE_SECONDS = 30 * 24 * 60 * 60;

// Next.js: like app.get("/api/move-stats") in Express. It runs only on the
// server, so the Lichess token never reaches the browser.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lookup = parseMoveStatsRequest(searchParams);
  if (!lookup.ok) {
    return new Response(lookup.error, { status: HTTP_BAD_REQUEST });
  }

  const stats = await lookUpMoveStats(lookup.value, request.signal);
  if (!stats.ok) {
    return Response.json(stats.problem, { status: HTTP_SERVICE_UNAVAILABLE });
  }
  return Response.json(stats.value, {
    headers: { "Cache-Control": `public, max-age=${CACHE_SECONDS}` },
  });
}
