import { AI_SIDE_LABELS } from "../ai-side-labels";
import { useGameStore } from "../store";

/** Says which side the AI plays, because the picker is inside the options. */
export function AiSideLabel() {
  const aiSide = useGameStore((state) => state.aiSide);
  const isAiPaused = useGameStore((state) => state.isAiPaused);

  return (
    <p className="text-muted-foreground text-sm">
      AI plays: {AI_SIDE_LABELS[aiSide]}
      {isAiPaused && " (paused)"}
    </p>
  );
}
