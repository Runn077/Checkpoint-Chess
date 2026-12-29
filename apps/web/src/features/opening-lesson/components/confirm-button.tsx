import { Button } from "@checkpoint-chess/ui/components/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@checkpoint-chess/ui/components/popover";

type ConfirmButtonProps = {
  label: string;
  /** What is lost, in a sentence. */
  warning: string;
  /** The choice that changes nothing. */
  cancelLabel: string;
  confirmLabel: string;
  disabled?: boolean;
  onConfirm: () => void;
};

/** A button that asks first, because what it does can't be undone. */
export function ConfirmButton({
  label,
  warning,
  cancelLabel,
  confirmLabel,
  disabled,
  onConfirm,
}: ConfirmButtonProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary" disabled={disabled}>
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label={confirmLabel}
        className="flex max-w-72 flex-col gap-4 text-sm"
      >
        <p>{warning}</p>
        <div className="flex gap-2">
          {/* First, so that it gets the focus and not the other one. */}
          <PopoverClose asChild>
            <Button variant="secondary">{cancelLabel}</Button>
          </PopoverClose>
          <Button variant="destructive" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
