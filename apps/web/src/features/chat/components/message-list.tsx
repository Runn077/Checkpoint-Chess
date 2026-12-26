import type { ChatMessage } from "@checkpoint-chess/ai";
import { visibleParts } from "../message-parts";

type MessageListProps = {
  messages: ChatMessage[];
};

export function MessageList({ messages }: MessageListProps) {
  return (
    <ul className="flex flex-col gap-4">
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
    </ul>
  );
}

function Message({ message }: { message: ChatMessage }) {
  const parts = visibleParts(message);
  // The AI's message exists before its first words arrive.
  if (parts.length === 0) return null;

  const isFromUser = message.role === "user";
  return (
    <li
      className={
        isFromUser
          ? "wrap-anywhere max-w-[85%] self-end whitespace-pre-wrap rounded-lg bg-secondary px-3 py-2 text-secondary-foreground"
          : "wrap-anywhere flex flex-col gap-2 whitespace-pre-wrap"
      }
    >
      <span className="sr-only">{isFromUser ? "You: " : "AI: "}</span>
      {parts.map(({ kind, text }, index) => (
        <p
          // biome-ignore lint/suspicious/noArrayIndexKey: parts have no id, and new ones are only added at the end.
          key={index}
          className={
            kind === "action" ? "text-muted-foreground text-sm" : undefined
          }
        >
          {text}
        </p>
      ))}
    </li>
  );
}
