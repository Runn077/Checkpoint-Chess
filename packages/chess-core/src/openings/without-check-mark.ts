const CHECK_MARK = /[+#]$/;

/** For comparing moves of two lists, which can differ in marking a check. */
export function withoutCheckMark(san: string): string {
  return san.replace(CHECK_MARK, "");
}
