export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "High" | "Medium" | "Low";

// The values the forms offer and the API accepts.
export const TICKET_STATUSES: readonly TicketStatus[] = [
  "Open",
  "In progress",
  "Closed",
];

export const TICKET_PRIORITIES: readonly TicketPriority[] = [
  "Low",
  "Medium",
  "High",
];

// A row of the `tickets` table. The database owns the data; this file only
// holds the shared types (no sample data, no in-memory list).
export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to: number | null;
  created_at: string;
};

export type NewTicketInput = {
  title: string;
  description: string;
  priority: TicketPriority;
};

// The fields staff may change on a ticket.
export type TicketUpdate = {
  status?: TicketStatus;
  priority?: TicketPriority;
  assigned_to?: number | null;
};

// A row of the `users` table (the support team).
export type User = {
  id: number;
  name: string;
  email: string;
};

// A row of the `replies` table.
export type Reply = {
  id: number;
  ticket_id: number;
  body: string;
  created_at: string;
};
