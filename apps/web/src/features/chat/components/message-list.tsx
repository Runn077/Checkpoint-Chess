import type { UIMessage } from "ai";
import { messageText } from "../message-text";

type MessageListProps = {
  messages: UIMessage[];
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

function Message({ message }: { message: UIMessage }) {
  const text = messageText(message);
  // The AI's message exists before its first words arrive.
  if (text === "") return null;

  const isFromUser = message.role === "user";
  return (
    <li
      className={
        isFromUser
          ? "wrap-anywhere max-w-[85%] self-end whitespace-pre-wrap rounded-lg bg-secondary px-3 py-2 text-secondary-foreground"
          : "wrap-anywhere whitespace-pre-wrap"
      }
    >
      <span className="sr-only">{isFromUser ? "You: " : "AI: "}</span>
      {text}
    </li>
  );
}
