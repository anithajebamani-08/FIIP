export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "High" | "Medium" | "Low";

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

// A row of the `replies` table.
export type Reply = {
  id: number;
  ticket_id: number;
  body: string;
  created_at: string;
};
