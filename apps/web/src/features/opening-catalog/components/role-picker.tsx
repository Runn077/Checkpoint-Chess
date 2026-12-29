import { SegmentedControl } from "@checkpoint-chess/ui/components/segmented-control";
import { openingPath } from "../paths";
import type { PlayRole } from "../play-role";

const OPTIONS = [
  { value: "learn", label: "Learn it" },
  { value: "against", label: "Play against it" },
] as const;

type RolePickerProps = {
  openingName: string;
  role: PlayRole;
};

/** Chooses between playing an opening and playing against it. */
export function RolePicker({ openingName, role }: RolePickerProps) {
  function setRole(newRole: PlayRole) {
    // Next.js: this updates useSearchParams without asking the server for the
    // page again. Replacing keeps the back button for leaving the page.
    window.history.replaceState(null, "", openingPath(openingName, newRole));
  }

  return (
    <SegmentedControl
      aria-label="What to practice"
      options={OPTIONS}
      value={role}
      onValueChange={setRole}
      className="self-start"
    />
  );
}
