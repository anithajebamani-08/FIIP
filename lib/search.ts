import type { Ticket } from "@/lib/tickets";

// The ticket search, in one place. Used by the home page's ticket list.
// It matches the title, ignoring capitals.
export function searchTickets(tickets: Ticket[], query: string): Ticket[] {
  const needle = query.toLowerCase();
  return tickets.filter((ticket) =>
    ticket.title.toLowerCase().includes(needle)
  );
}
