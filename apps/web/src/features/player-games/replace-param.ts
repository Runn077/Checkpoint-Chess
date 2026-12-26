/**
 * Keeps a choice on the page in its address, such as days=30. Null takes it out.
 */
export function replaceParam(name: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value === null) url.searchParams.delete(name);
  else url.searchParams.set(name, value);
  // Next.js: this updates useSearchParams without asking the server for the
  // page again. Replacing keeps the back button for leaving the page.
  window.history.replaceState(null, "", url);
}
