import type { ChesscomResult } from "@checkpoint-chess/chesscom/player-games";
import { problemResponse } from "./problem-response";
import { allowChesscomLookup, visitorOf } from "./visitor-limit";

type LookUp = (options: {
  visitor: string;
  abortSignal: AbortSignal;
}) => Promise<ChesscomResult<unknown>>;

/**
 * Runs a chess.com lookup for a route, unless the visitor made too many. The
 * visitor's browser keeps the answer for the lifetime, but never a problem.
 */
export async function answerChesscomRequest(
  request: Request,
  lookUp: LookUp,
  lifetimeSeconds: number,
): Promise<Response> {
  const visitor = visitorOf(request);
  if (!(await allowChesscomLookup(visitor))) {
    return problemResponse("too-many-requests");
  }
  const result = await lookUp({ visitor, abortSignal: request.signal });
  if (!result.ok) return problemResponse(result.problem);
  return Response.json(result.value, {
    // "private" lets only the visitor's own browser keep it, not a server in
    // between, because it says whose games they looked at.
    headers: { "Cache-Control": `private, max-age=${lifetimeSeconds}` },
  });
}
