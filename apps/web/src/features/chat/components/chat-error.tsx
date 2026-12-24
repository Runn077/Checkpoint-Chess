import { parseChatErrorCode } from "@chess-chat/ai/chat-error";
import { Button } from "@chess-chat/ui/components/button";
import { ERROR_MESSAGES } from "../error-messages";

type ChatErrorProps = {
  error: Error;
  onRetry: () => void;
};

export function ChatError({ error, onRetry }: ChatErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-2">
      <p className="text-destructive">
        {ERROR_MESSAGES[parseChatErrorCode(error.message)]}
      </p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
