// Next.js: the navbar also imports this feature, on the server, where the address
// can only be read by the page. So this file says that it needs the browser.
"use client";

import { useSearchParams } from "next/navigation";
import { type PlayRole, parsePlayRole, ROLE_PARAM } from "../play-role";

/** The role in the address, so a link and the back button keep it. */
export function usePlayRole(): PlayRole {
  return parsePlayRole(useSearchParams().get(ROLE_PARAM));
}
