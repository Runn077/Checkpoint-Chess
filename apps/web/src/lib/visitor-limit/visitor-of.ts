import { isIP } from "node:net";
import { networkOf } from "./network-of";

/** Stands for everyone whose address we can't be sure of. */
export const UNKNOWN_VISITOR = "unknown";

let hasWarned = false;

/**
 * Tells visitors apart by their internet address.
 *
 * Next.js: a route can't see the connection, unlike req.socket in Express. It
 * only gets the X-Forwarded-For header, in which every proxy adds the address
 * it was called from at the end. Anyone can send that header with a made-up
 * start, so only the entries of our own proxies count. TRUSTED_PROXY_COUNT says
 * how many there are, like Express's "trust proxy" setting.
 *
 * Visitors without a trusted address share one limit. That is strict, but a
 * wrong setting can't switch the limit off.
 */
export function visitorOf(request: Request): string {
  const proxyCount = trustedProxyCount();
  const addresses = (request.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((address) => address.trim());
  const address = proxyCount > 0 ? addresses.at(-proxyCount) : undefined;

  if (!address || !isIP(address)) {
    warnOnce();
    return UNKNOWN_VISITOR;
  }
  return networkOf(address);
}

/** Without the setting, or with a wrong one, no address is trusted. */
function trustedProxyCount(): number {
  const count = Number(process.env.TRUSTED_PROXY_COUNT);
  return Number.isInteger(count) && count > 0 ? count : 0;
}

function warnOnce() {
  // On your own computer, there is only one visitor.
  if (hasWarned || process.env.NODE_ENV !== "production") return;
  hasWarned = true;
  console.warn(
    "Visitors can't be told apart, so they share one limit. Check TRUSTED_PROXY_COUNT.",
  );
}
