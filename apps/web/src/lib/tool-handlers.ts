import type { ToolHandlers } from "@chess-chat/ai";
import { boardToolHandlers } from "@/features/board";
import { engineToolHandlers } from "@/features/engine";

/** Connects every AI tool to the feature that does its work. */
export const toolHandlers: ToolHandlers = {
  ...boardToolHandlers,
  ...engineToolHandlers,
};
