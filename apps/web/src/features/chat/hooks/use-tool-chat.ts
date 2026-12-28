import { useChat } from "@ai-sdk/react";
import type {
  BoardState,
  ChatMessage,
  ChatTools,
  MoveRecord,
  ToolHandlers,
} from "@checkpoint-chess/ai";
import { parseChatErrorCode } from "@checkpoint-chess/ai/chat-error";
import { DefaultChatTransport } from "ai";
import { useRef, useState } from "react";
import { boardChanges } from "../board-changes";
import type { ChatNote } from "../chat-entries";
import { createUserMessage } from "../create-user-message";
import { ERROR_MESSAGES } from "../error-messages";
import {
  hasUsedTool,
  isToolRunning,
  shouldContinueReply,
  toolFailure,
} from "../reply-steps";
import { runTool } from "../run-tool";

type ToolChatOptions = {
  toolHandlers: ToolHandlers;
  /** Read again for every request, so the AI always sees the latest board. */
  getBoardState: () => BoardState;
};

type ToolCall = {
  [Name in keyof ChatTools]: {
    toolName: Name;
    toolCallId: string;
    input: ChatTools[Name]["input"];
  };
}[keyof ChatTools];

export type ToolChat = ReturnType<typeof useToolChat>;

/** A conversation with an AI that can use our tools. */
export function useToolChat({ toolHandlers, getBoardState }: ToolChatOptions) {
  const [notes, setNotes] = useState<ChatNote[]>([]);
  /** The moves the AI knows about, because it was told or played them. */
  const knownMovesRef = useRef<MoveRecord[]>([]);
  /** Ends when the newest tool call is done. */
  const toolQueueRef = useRef(Promise.resolve());
  /** Stops the tools of the current reply. */
  const stopToolsRef = useRef(new AbortController());

  // useChat sends messages to /api/chat and adds the reply as it arrives.
  const chat = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      body: () => ({ board: getBoardState() }),
    }),
    onToolCall: ({ toolCall }) => {
      // The AI asked for a tool that doesn't exist or gave it invalid input.
      // The AI SDK has already recorded that error for it.
      if (toolCall.dynamic) return;

      // One at a time and in order, because each move depends on the last one.
      // Not returned: the AI SDK waits for this function before it saves any
      // output, so waiting here would never end.
      const { signal } = stopToolsRef.current;
      toolQueueRef.current = toolQueueRef.current.then(() =>
        answerToolCall(toolCall, signal),
      );
    },
    sendAutomaticallyWhen: ({ messages }) =>
      !stopToolsRef.current.signal.aborted && shouldContinueReply(messages),
  });
  const { messages, status, error } = chat;

  async function answerToolCall(
    { toolName, toolCallId, input }: ToolCall,
    abortSignal: AbortSignal,
  ) {
    const outcome = await runTool(toolHandlers, toolName, input, {
      abortSignal,
    });
    if (outcome.ok) knownMovesRef.current = getBoardState().moves;

    const call = { tool: toolName, toolCallId };
    void chat.addToolOutput(
      "failure" in outcome
        ? { ...call, state: "output-error", errorText: outcome.failure }
        : { ...call, output: outcome },
    );
  }

  function sendText(text: string) {
    const { moves } = getBoardState();
    const changes = boardChanges(knownMovesRef.current, moves);
    knownMovesRef.current = moves;
    stopToolsRef.current = new AbortController();
    return chat.sendMessage(createUserMessage(text, changes));
  }

  /** Shows something from the app in the chat, without asking the AI. */
  function addNote(parts: ChatNote["parts"]) {
    setNotes((before) => [...before, { messageCount: messages.length, parts }]);
  }

  /** Tries again after an error. */
  function retry() {
    stopToolsRef.current = new AbortController();
    // Starting the reply over would repeat moves that are already on the
    // board, so carry on from the last one instead.
    return hasUsedTool(messages) ? chat.sendMessage() : chat.regenerate();
  }

  function stop() {
    stopToolsRef.current.abort();
    return chat.stop();
  }

  const isReplying =
    status === "submitted" || status === "streaming" || isToolRunning(messages);
  const errorMessage = error
    ? ERROR_MESSAGES[parseChatErrorCode(error.message)]
    : toolFailure(messages);

  return {
    messages,
    notes,
    addNote,
    sendText,
    retry,
    stop,
    isReplying,
    errorMessage: isReplying ? null : errorMessage,
  };
}
