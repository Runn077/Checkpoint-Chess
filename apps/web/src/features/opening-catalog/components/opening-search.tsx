import { Input } from "@checkpoint-chess/ui/components/input";
import { useOpeningCatalogStore } from "../store";

/** Searches all openings while the person types. */
export function OpeningSearch({ openingCount }: { openingCount: number }) {
  const query = useOpeningCatalogStore((state) => state.query);
  const setQuery = useOpeningCatalogStore((state) => state.setQuery);
  return (
    <search className="block w-full max-w-md">
      <Input
        type="search"
        aria-label="Search openings"
        placeholder={`Search all ${openingCount} openings`}
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
    </search>
  );
}
