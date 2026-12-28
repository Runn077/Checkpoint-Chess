import type { ChatEntry } from "../chat-entries";

type MessageListProps = {
  entries: ChatEntry[];
};

export function MessageList({ entries }: MessageListProps) {
  return (
    <ul className="flex flex-col gap-4">
      {entries.map((entry) => (
        <Message key={entry.id} entry={entry} />
      ))}
    </ul>
  );
}

function Message({ entry: { isFromUser, parts } }: { entry: ChatEntry }) {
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
