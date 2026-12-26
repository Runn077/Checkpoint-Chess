import { Button } from "@checkpoint-chess/ui/components/button";
import { useOpeningIndexStore } from "../opening-index-store";

/** Says that the openings list didn't load, and loads it again on request. */
export function OpeningsError() {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
      <p className="text-destructive">Openings didn't load.</p>
      <Button
        variant="secondary"
        onClick={() => useOpeningIndexStore.setState({ result: null })}
      >
        Try again
      </Button>
    </div>
  );
}
