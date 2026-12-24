import { useChat } from "@ai-sdk/react";
import type { BoardState, ChatMessage, ToolHandlers } from "@chess-chat/ai";
import { DefaultChatTransport } from "ai";
import { hasUsedTool, shouldContinueReply } from "../reply-steps";
import { runTool } from "../run-tool";

export type ToolChatOptions = {
  toolHandlers: ToolHandlers;
  /** Read again for every request, so the AI always sees the latest board. */
  getBoardState: () => BoardState;
};

/** A conversation with an AI that can use our tools. */
export function useToolChat({ toolHandlers, getBoardState }: ToolChatOptions) {
  // useChat sends messages to /api/chat and adds the reply as it arrives.
  const { messages, sendMessage, regenerate, addToolOutput, ...chat } =
    useChat<ChatMessage>({
      transport: new DefaultChatTransport({
        body: () => ({ board: getBoardState() }),
      }),
      onToolCall: ({ toolCall }) => {
        // The AI asked for a tool that doesn't exist or gave it invalid input.
        // The AI SDK has already recorded that error for it.
        if (toolCall.dynamic) return;

        // Not awaited: the AI SDK waits for this function before it saves the
        // output, so waiting here would never end.
        void addToolOutput({
          tool: toolCall.toolName,
          toolCallId: toolCall.toolCallId,
          output: runTool(toolHandlers, toolCall.toolName, toolCall.input),
        });
      },
      sendAutomaticallyWhen: ({ messages }) => shouldContinueReply(messages),
    });

  /** Tries again after an error. */
  function retry() {
    // Starting the reply over would repeat moves that are already on the
    // board, so carry on from the last one instead.
    return hasUsedTool(messages) ? sendMessage() : regenerate();
  }

  return { ...chat, messages, sendMessage, retry };
}
