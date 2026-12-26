import type { Style } from "./styles";

type StyleLabel = { name: string; description: string };

/** What people see for each style. */
export const STYLE_LABELS: Record<Style, StyleLabel> = {
  balanced: {
    name: "Balanced",
    description: "Plays Stockfish's own choice.",
  },
  aggressive: {
    name: "Aggressive",
    description: "Prefers attacks, checks and sacrifices.",
  },
  solid: {
    name: "Solid",
    description: "Prefers safe, quiet moves and trades.",
  },
  defensive: {
    name: "Defensive",
    description: "Guards its king and stops threats first.",
  },
};
