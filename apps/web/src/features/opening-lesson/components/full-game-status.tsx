import type { GameResult, PlayedMove } from "@checkpoint-chess/chess-core";
import { useStrengthWords } from "@/features/engine";
import { lineWords } from "@/features/opening-catalog";
import { resultWords } from "../result-words";
import type { Side } from "../sides";
import type { BookStatus } from "../variation-book";

type FullGameStatusProps = {
  side: Side;
  /** Null while the game goes on. */
  result: GameResult | null;
  isPersonsTurn: boolean;
  variationName: string;
  /** The usual moves into the variation. */
  way: PlayedMove[];
  status: BookStatus;
};

/** Says whose turn it is or how the game ended, and what became of the opening. */
export function FullGameStatus({
  side,
  result,
  isPersonsTurn,
  variationName,
  way,
  status,
}: FullGameStatusProps) {
  const strength = useStrengthWords();
  return (
    <div className="flex flex-col gap-2">
      <p role="status">
        {result && resultWords(result, side)}
        {!result && (isPersonsTurn ? "Your move." : "Your opponent moves.")}
      </p>
      <p role="status" className="text-muted-foreground">
        <OpeningNote
          status={status}
          variationName={variationName}
          way={way}
          isOver={result !== null}
        />
      </p>
      <p className="text-muted-foreground">Stockfish: {strength}</p>
    </div>
  );
}

function OpeningNote({
  status,
  variationName,
  way,
  isOver,
}: Pick<FullGameStatusProps, "status" | "variationName" | "way"> & {
  isOver: boolean;
}) {
  if (status.kind === "following") {
    return (
      <>
        The opening's moves:{" "}
        <span className="font-mono">
          {lineWords(way.map(({ san }) => san))}
        </span>
      </>
    );
  }
  if (status.kind === "reached") {
    return `You reached the opening: ${variationName}.${isOver ? "" : " Play on from here."}`;
  }
  return (
    <>
      You left the opening
      {status.leftWith && (
        <>
          {" with "}
          <span className="font-mono">{status.leftWith.label}</span>
        </>
      )}
      .{!isOver && " The game goes on."}
    </>
  );
}
