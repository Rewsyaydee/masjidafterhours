/**
 * Joins class names and drops falsy values.
 * Deliberately tiny — no dependency needed for this.
 */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}
