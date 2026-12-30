import type { ChesscomResult } from "@checkpoint-chess/chesscom/player-games";
import { problemResponse } from "./problem-response";
import { allowChesscomLookup, visitorOf } from "./visitor-limit";

type LookUp = (options: {
  visitor: string;
  abortSignal: AbortSignal;
}) => Promise<ChesscomResult<unknown>>;

/** Runs a chess.com lookup for a route, unless the visitor made too many. */
export async function answerChesscomRequest(
  request: Request,
  lookUp: LookUp,
): Promise<Response> {
  const visitor = visitorOf(request);
  if (!(await allowChesscomLookup(visitor))) {
    return problemResponse("too-many-requests");
  }
  const result = await lookUp({ visitor, abortSignal: request.signal });
  return result.ok
    ? Response.json(result.value)
    : problemResponse(result.problem);
}
