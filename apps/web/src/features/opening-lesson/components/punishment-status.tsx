import { shareWords } from "@/features/move-stats";
import { countPunishingMoves, type Punishment } from "../punishment";
import type { Side } from "../sides";

type PunishmentStatusProps = {
  punishment: Punishment;
  side: Side;
  isPersonsTurn: boolean;
};

/** Says what to do next, or how punishing the mistake went. */
export function PunishmentStatus({
  punishment,
  side,
  isPersonsTurn,
}: PunishmentStatusProps) {
  const { mistake, checking, triedLabel, finalChance } = punishment;
  if (finalChance !== null) {
    const { moveCount, foundCount } = countPunishingMoves(punishment, side);
    return (
      <div role="status">
        <p className="text-success">You punished the mistake.</p>
        <p>
          Your chance to win went from {shareWords(mistake.chanceBefore)} to{" "}
          {shareWords(finalChance)}. You found {foundCount} of {moveCount} moves
          on the first try, without a hint.
        </p>
      </div>
    );
  }
  if (triedLabel) {
    return (
      <p role="status">
        There is a better move than{" "}
        <span className="font-mono">{triedLabel}</span>. Try another one.
      </p>
    );
  }
  return (
    <p role="status" className="text-muted-foreground">
      {checking && "Checking your move"}
      {!checking &&
        (isPersonsTurn ? "Find the best move." : "Your opponent moves")}
    </p>
  );
}
