import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names. When two set the same property, the later one wins. */
export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes));
}
