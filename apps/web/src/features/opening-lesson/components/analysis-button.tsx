import { Button } from "@checkpoint-chess/ui/components/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@checkpoint-chess/ui/components/popover";
import { useHasGame } from "@/features/board";

const LABEL = "Analysis";

type AnalysisButtonProps = {
  /** Whether there are no moves to take along. */
  disabled: boolean;
  onAnalyze: () => void;
};

/**
 * Takes the position to the analysis board. It asks first if that has a game,
 * because the game can't be brought back.
 */
export function AnalysisButton({ disabled, onAnalyze }: AnalysisButtonProps) {
  const hasGame = useHasGame();
  if (!hasGame) {
    return (
      <Button variant="secondary" disabled={disabled} onClick={onAnalyze}>
        {LABEL}
      </Button>
    );
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" disabled={disabled}>
          {LABEL}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="Replace the game"
        className="flex max-w-72 flex-col gap-4 text-sm"
      >
        <p>This replaces the game on the analysis board.</p>
        <div className="flex gap-2">
          {/* First, so that it gets the focus and not the other one. */}
          <PopoverClose asChild>
            <Button variant="secondary">Keep game</Button>
          </PopoverClose>
          <Button variant="destructive" onClick={onAnalyze}>
            Replace game
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
