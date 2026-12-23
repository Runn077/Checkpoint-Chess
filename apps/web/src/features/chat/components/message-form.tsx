import { Button } from "@chess-chat/ui/components/button";
import { Textarea } from "@chess-chat/ui/components/textarea";
import { type RefObject, useId } from "react";

type MessageFormProps = {
  draft: string;
  onDraftChange: (draft: string) => void;
  messageBoxRef: RefObject<HTMLTextAreaElement | null>;
};

export function MessageForm({
  draft,
  onDraftChange,
  messageBoxRef,
}: MessageFormProps) {
  const statusId = useId();

  return (
    <form className="flex flex-col gap-2 border-border border-t p-4">
      <div className="flex items-end gap-2">
        <Textarea
          ref={messageBoxRef}
          aria-label="Message"
          aria-describedby={statusId}
          placeholder="Type a message"
          rows={1}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
        />
        {/* TODO: turn this on once there is an AI to send messages to. */}
        <Button type="submit" size="field" disabled>
          Send
        </Button>
      </div>
      <p id={statusId} className="text-muted-foreground text-sm">
        The AI isn't connected yet, so you can't send messages.
      </p>
    </form>
  );
}
