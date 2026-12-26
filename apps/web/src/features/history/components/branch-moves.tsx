import { useGameLines, useGameStore } from "@/features/board";
import { MoveButton } from "./move-button";

/** The person's own moves beside the opened game. Without any it shows nothing. */
export function BranchMoves() {
  const { branch, isOnBranch } = useGameLines();
  const currentCount = useGameStore((state) => state.moves.length);
  const goToMove = useGameStore((state) => state.goToMove);
  if (!branch) return null;
  const { line, startCount } = branch;

  return (
    <ol
      aria-label="Your branch"
      className="my-1 ml-10 flex flex-wrap items-center border-input border-l-2 pl-2"
    >
      {line.slice(startCount).map((move, index) => {
        const moveCount = startCount + index + 1;
        const isWhiteMove = moveCount % 2 === 1;
        return (
          <li key={moveCount}>
            <MoveButton
              move={move}
              isCurrent={isOnBranch && moveCount === currentCount}
              isTakenBack={!isOnBranch || moveCount > currentCount}
              isNumbered={isWhiteMove || index === 0}
              onSelect={() => goToMove(moveCount, line)}
            />
          </li>
        );
      })}
    </ol>
  );
}
