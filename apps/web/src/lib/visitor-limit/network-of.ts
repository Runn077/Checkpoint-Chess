import { isIPv6 } from "node:net";

const GROUP_COUNT = 8;

/** One home or phone usually gets all addresses that share these. */
const NETWORK_GROUP_COUNT = 4;

/** An IPv4 address written as an IPv6 one, such as "::ffff:203.0.113.7". */
const WRAPPED_IPV4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i;

/**
 * What a visitor can't easily change about a valid address. That is the whole
 * address for IPv4, and the first half for IPv6, where one person has
 * billions of addresses to choose from.
 */
export function networkOf(address: string): string {
  const ipv4 = WRAPPED_IPV4.exec(address)?.[1];
  if (ipv4) return ipv4;
  if (!isIPv6(address)) return address;

  // "::" stands for as many zeros as are missing.
  const [start = "", end] = address.split("::");
  const startGroups = groupsIn(start);
  const endGroups = groupsIn(end ?? "");
  const zeros = Array.from(
    { length: GROUP_COUNT - startGroups.length - endGroups.length },
    () => 0,
  );
  return [...startGroups, ...zeros, ...endGroups]
    .slice(0, NETWORK_GROUP_COUNT)
    .map((group) => group.toString(16))
    .join(":");
}

function groupsIn(part: string): number[] {
  if (part === "") return [];
  return part.split(":").map((group) => Number.parseInt(group, 16));
}
