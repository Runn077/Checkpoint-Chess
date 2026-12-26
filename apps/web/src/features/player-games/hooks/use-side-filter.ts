import { useSearchParams } from "next/navigation";
import { replaceParam } from "../replace-param";
import { parseSideFilter, type SideFilter } from "../side-filter";

const SIDE_PARAM = "side";

/** The side whose openings show. In the address, like the page's other choices. */
export function useSideFilter() {
  const sideFilter = parseSideFilter(useSearchParams().get(SIDE_PARAM));

  function setSideFilter(newFilter: SideFilter) {
    replaceParam(SIDE_PARAM, newFilter === "both" ? null : newFilter);
  }

  return { sideFilter, setSideFilter };
}
