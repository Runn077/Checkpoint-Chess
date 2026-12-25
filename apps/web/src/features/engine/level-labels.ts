import type { Level } from "./levels";

type LevelLabel = { name: string; description: string };

/** What people see for each level. */
export const LEVEL_LABELS: Record<Level, LevelLabel> = {
  beginner: {
    name: "Beginner",
    description: "Looks only at the next move and often makes big mistakes.",
  },
  easy: {
    name: "Easy",
    description: "Looks a little further, but still makes many mistakes.",
  },
  casual: {
    name: "Casual",
    description: "Plays sensible moves, with a mistake now and then.",
  },
};
