import type { ToolHandlers } from "@chess-chat/ai";
import { boardToolHandlers } from "@/features/board";
import { engineToolHandlers } from "@/features/engine";
import { openingToolHandlers } from "@/features/openings";

/** Connects every AI tool to the feature that does its work. */
export const toolHandlers: ToolHandlers = {
  ...boardToolHandlers,
  ...engineToolHandlers,
  ...openingToolHandlers,
};
