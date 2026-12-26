import { Button } from "@checkpoint-chess/ui/components/button";

const EXAMPLE_PROMPTS = [
  "Play Black against me",
  "What is a good plan here?",
  "Practice the Italian Game as White",
];

type EmptyChatProps = {
  onExampleSelect: (prompt: string) => void;
};

export function EmptyChat({ onExampleSelect }: EmptyChatProps) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground">
        Ask about the position, or tell the AI what to play.
      </p>
      <ul className="flex flex-wrap gap-2">
        {EXAMPLE_PROMPTS.map((prompt) => (
          <li key={prompt}>
            <Button variant="secondary" onClick={() => onExampleSelect(prompt)}>
              {prompt}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
