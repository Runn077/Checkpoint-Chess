import { Button } from "@checkpoint-chess/ui/components/button";
import { useHasGame } from "@/features/board";
import { ConfirmButton } from "./confirm-button";

const LABEL = "Analysis";

type AnalysisButtonProps = {
  /** Whether there are no moves to take along. */
  disabled?: boolean;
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
    <ConfirmButton
      label={LABEL}
      warning="This replaces the game on the analysis board."
      cancelLabel="Keep game"
      confirmLabel="Replace game"
      disabled={disabled}
      onConfirm={onAnalyze}
    />
  );
}
