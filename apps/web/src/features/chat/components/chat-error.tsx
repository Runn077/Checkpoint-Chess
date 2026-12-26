import { Button } from "@checkpoint-chess/ui/components/button";

type ChatErrorProps = {
  message: string;
  onRetry: () => void;
};

export function ChatError({ message, onRetry }: ChatErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-2">
      <p className="text-destructive">{message}</p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
