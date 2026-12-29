export { AI_SIDES, type AiSide, isAiTurn, isGameOver } from "./ai-side";
export { applyMove, type Move, type PlayedMove } from "./apply-move";
export { type BoardSquare, boardSquares } from "./board-squares";
export { type CapturedPiece, capturedPiece } from "./captured-piece";
export {
  describePosition,
  type GameStatus,
  type PositionDescription,
} from "./describe-position";
export { ELO_MARGIN, type EloEstimate, estimateElo } from "./estimate-elo";
export {
  type EngineScore,
  type Evaluation,
  evaluationFromScore,
  finalEvaluation,
  noBetterThan,
  type PositionAnalysis,
  whiteShare,
  winChance,
} from "./evaluation";
export {
  type FinishedGame,
  type PlayerNames,
  UNKNOWN_PLAYERS,
} from "./finished-game";
export { type GameAccuracy, gameAccuracy } from "./game-accuracy";
export { type GameResult, gameResult } from "./game-result";
export { type LegalTarget, legalTargets } from "./legal-targets";
export { type AnalyzedMove, isWhiteMove, moveLoss } from "./move-loss";
export { type MoveRow, moveRows, type NumberedMove } from "./move-rows";
export { type MoveTraits, moveTraits } from "./move-traits";
export { countGames } from "./openings/count-games";
export { findOpening } from "./openings/find-opening";
export {
  type BookProgress,
  followBook,
  type KnownMove,
} from "./openings/follow-book";
export { nameOpening } from "./openings/name-opening";
export { openingSlug } from "./openings/name-words";
export { createOpeningBook, type OpeningBook } from "./openings/opening-book";
export {
  groupOpenings,
  groupVariations,
  type OpeningGroup,
} from "./openings/opening-groups";
export {
  createOpeningIndex,
  isOpeningMove,
  type OpeningIndex,
  type OpeningNames,
} from "./openings/opening-index";
export { type OpeningLine, parseOpenings } from "./openings/parse-openings";
export { type PlayedCounts, popularMoves } from "./openings/popular-moves";
export { positionKey } from "./openings/position-key";
export {
  type LookUpGames,
  type RankedGroup,
  rankByGames,
} from "./openings/rank-by-games";
export { searchOpenings } from "./openings/search-openings";
export { usualMoves } from "./openings/usual-moves";
export {
  shortVariationName,
  type Variation,
  variationsAt,
} from "./openings/variations";
export { otherMoves } from "./other-moves";
export { parsePgn } from "./parse-pgn";
export { playMoves } from "./play-moves";
export { MOVE_RATINGS, type MoveRating, rateMove } from "./rate-move";
export type { Result } from "./result";
export { STARTING_FEN } from "./starting-fen";
