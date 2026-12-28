import { Button } from "@checkpoint-chess/ui/components/button";
import { shareWords } from "@/features/move-stats";
import { RatingLabel } from "@/features/ratings";
import type { CommonMistake } from "../find-mistakes";

type MistakeRowProps = {
  mistake: CommonMistake;
  isSelected: boolean;
  onSelect: () => void;
};

/** One mistake with how bad it is and how many people make it. */
export function MistakeRow({ mistake, isSelected, onSelect }: MistakeRowProps) {
  const { move, rating, share } = mistake;
  return (
    <li>
      <Button
        variant="ghost"
        size="compact"
        aria-pressed={isSelected}
        onClick={onSelect}
        className="w-full justify-start gap-2"
      >
        <span className="font-mono font-normal">{move.label}</span>
        <RatingLabel rating={rating} />
        <span className="ml-auto font-normal text-muted-foreground">
          {shareWords(share)} play it
        </span>
      </Button>
    </li>
  );
}
