import { useBestMove } from "@/features/best-move";
import { RatingLabel, type RatingState } from "@/features/ratings";
import type { Side } from "../find-mistakes";
import { type Attempt, verdictOn } from "../read-attempt";

type RetryStatusProps = {
  side: Side;
  attempt: Attempt;
  /** The rating of the tried move, if there is one. */
  triedRating: RatingState;
};

const SIDE_NAMES = { white: "White", black: "Black" };

/** One line on what to do, or on how good the tried move is. */
export function RetryStatus(props: RetryStatusProps) {
  return (
    <p role="status">
      <StatusWords {...props} />
    </p>
  );
}

function StatusWords({ side, attempt, triedRating }: RetryStatusProps) {
  const { move: bestMove } = useBestMove();
  switch (attempt.kind) {
    case "open":
      return bestMove ? (
        <>
          The best move is <MoveName>{bestMove.san}</MoveName>.
        </>
      ) : (
        `Find a better move for ${SIDE_NAMES[side]}.`
      );
    case "repeated":
      return "That's the move from the game.";
    case "away":
      return "The board shows another position.";
    case "tried":
      return <TriedWords san={attempt.move.san} rating={triedRating} />;
  }
}

function TriedWords({ san, rating }: { san: string; rating: RatingState }) {
  const move = <MoveName>{san}</MoveName>;
  switch (verdictOn(rating)) {
    case "checking":
      return <>Checking {move}</>;
    case "unchecked":
      return <>{move} couldn't be checked.</>;
    case "right":
      return (
        <>
          {move}
          <RatingLabel rating={rating} />{" "}
          <span className="text-success">Well found.</span>
        </>
      );
    case "wrong":
      return (
        <>
          {move}
          <RatingLabel rating={rating} /> There is a better move.
        </>
      );
  }
}

function MoveName({ children }: { children: string }) {
  return <span className="font-mono">{children}</span>;
}
