import type { TicketPriority } from "@/lib/tickets";

// What the AI is allowed to tell us: one priority, and nothing else.
export type Suggestion = {
  priority: TicketPriority;
};

const ALLOWED: readonly string[] = ["Low", "Medium", "High"];

// Keeps the priority only when it is exactly Low, Medium or High.
// A different word, a missing answer or a wrong shape gives null.
export function checkSuggestion(data: unknown): Suggestion | null {
  if (data === null || typeof data !== "object") return null;

  const priority = (data as { priority?: unknown }).priority;

  if (typeof priority !== "string") return null;
  if (!ALLOWED.includes(priority)) return null;

  return { priority: priority as TicketPriority };
}
