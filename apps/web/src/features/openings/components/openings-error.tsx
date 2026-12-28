import { Button } from "@checkpoint-chess/ui/components/button";
import { useOpeningIndexStore } from "../opening-index-store";

type OpeningsErrorProps = {
  /** Loads what is missing again. Without it, that is the opening index. */
  onRetry?: () => void;
};

/** Says that the openings list didn't load, and loads it again on request. */
export function OpeningsError({ onRetry = reloadIndex }: OpeningsErrorProps) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
      <p className="text-destructive">Openings didn't load.</p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

function reloadIndex() {
  useOpeningIndexStore.setState({ result: null });
}
