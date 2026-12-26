import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import type { GraphPoint } from "../graph-points";
import { placeOf } from "../graph-shape";
import { keyMistakes } from "../key-mistakes";
import { stepTo } from "../key-steps";
import { pickMove } from "../pick-move";
import { describePoint } from "../point-words";
import { GraphArea } from "./graph-area";
import { MistakeMark } from "./mistake-mark";

type GraphPlotProps = {
  points: GraphPoint[];
  /** The position on the board. */
  currentPoint: GraphPoint;
  /** The position under the mouse, as its number of moves. */
  pointedMoveCount: number | null;
  onPoint: (moveCount: number | null) => void;
  onSelect: (moveCount: number) => void;
};

/** The graph itself. It works like a slider through the game. */
export function GraphPlot({
  points,
  currentPoint,
  pointedMoveCount,
  onPoint,
  onSelect,
}: GraphPlotProps) {
  const lastMoveCount = points.length - 1;
  const { moveCount } = currentPoint;
  const marks = keyMistakes(points);
  const mistakes = marks.map((mark) => mark.moveCount);

  function moveUnder(event: MouseEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    return pickMove(event.clientX - left, { width, lastMoveCount, mistakes });
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    // A finger doesn't hover, so touch screens keep showing the current move.
    if (event.pointerType !== "touch") onPoint(moveUnder(event));
  }

  function step(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const target = stepTo(event.key, { moveCount, lastMoveCount, mistakes });
    if (target === null) return;
    // Also keeps the board's own shortcuts from moving a second time.
    event.preventDefault();
    onPoint(null);
    onSelect(target);
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Position in the game"
      aria-valuemin={0}
      aria-valuemax={lastMoveCount}
      aria-valuenow={moveCount}
      aria-valuetext={describePoint(currentPoint)}
      onClick={(event) => onSelect(moveUnder(event))}
      onPointerMove={point}
      onPointerLeave={() => onPoint(null)}
      onKeyDown={step}
      className="relative h-14 cursor-pointer rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <GraphArea points={points} />
      {pointedMoveCount !== null && (
        <PlaceLine
          place={placeOf(pointedMoveCount, lastMoveCount)}
          color="bg-muted-foreground"
        />
      )}
      <PlaceLine place={placeOf(moveCount, lastMoveCount)} color="bg-primary" />
      {marks.map((mark) => (
        <MistakeMark
          key={mark.moveCount}
          mistake={mark}
          lastMoveCount={lastMoveCount}
        />
      ))}
    </div>
  );
}

type PlaceLineProps = {
  /** From 0 at the start of the game to 1 at its end. */
  place: number;
  color: string;
};

/** An upright line at one position of the game. */
function PlaceLine({ place, color }: PlaceLineProps) {
  return (
    <div
      className={`absolute inset-y-0 w-0.5 -translate-x-1/2 ${color}`}
      style={{ left: `${place * 100}%` }}
    />
  );
}
