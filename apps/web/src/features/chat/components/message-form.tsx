import { Button } from "@checkpoint-chess/ui/components/button";
import { Textarea } from "@checkpoint-chess/ui/components/textarea";
import type { KeyboardEvent, RefObject, SubmitEvent } from "react";

type MessageFormProps = {
  draft: string;
  onDraftChange: (draft: string) => void;
  onSend: () => void;
  onStop: () => void;
  isReplying: boolean;
  messageBoxRef: RefObject<HTMLTextAreaElement | null>;
};

export function MessageForm({
  draft,
  onDraftChange,
  onSend,
  onStop,
  isReplying,
  messageBoxRef,
}: MessageFormProps) {
  const canSend = !isReplying && draft.trim() !== "";

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canSend) onSend();
  }

  /** Enter sends the message, and Shift+Enter starts a new line. */
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // While composing, such as in Japanese, Enter picks a word instead.
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    ) {
      return;
    }
    event.preventDefault();
    if (canSend) onSend();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 border-border border-t p-4"
    >
      <Textarea
        ref={messageBoxRef}
        aria-label="Message"
        placeholder="Type a message"
        rows={1}
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {isReplying ? (
        <Button key="stop" variant="secondary" size="field" onClick={onStop}>
          Stop
        </Button>
      ) : (
        <Button key="send" type="submit" size="field" disabled={!canSend}>
          Send
        </Button>
      )}
    </form>
  );
}
