import { isTextUIPart, type UIMessage } from "ai";

/** A message arrives in parts. This joins the ones that are text. */
export function messageText(message: UIMessage): string {
  return message.parts
    .filter(isTextUIPart)
    .map((part) => part.text)
    .join("");
}
