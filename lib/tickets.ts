export type TicketStatus = "Open" | "In progress" | "Closed";

export type TicketPriority = "High" | "Medium" | "Low";

export type Ticket = {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
};

const sampleTickets: Ticket[] = [
  {
    id: 101,
    title: "WiFi not working in the dormitory",
    description: "Students in Building C cannot connect to the campus WiFi.",
    status: "Open",
    priority: "High",
  },
  {
    id: 102,
    title: "Lab computer will not boot",
    description:
      "One workstation in the computer lab shows a blue screen on startup.",
    status: "In progress",
    priority: "High",
  },
  {
    id: 103,
    title: "Projector missing in lecture hall",
    description:
      "The projector in Lecture Hall 2 is not found by the lectern laptop.",
    status: "Closed",
    priority: "Medium",
  },
  {
    id: 104,
    title: "Lab printer jams on every print job",
    description:
      "The shared printer in the science lab jams after the first page.",
    status: "Open",
    priority: "Medium",
  },
  {
    id: 105,
    title: "Password reset for the student portal",
    description:
      "A staff member is locked out of the student portal after a password change.",
    status: "In progress",
    priority: "Low",
  },
];

// Tickets live in memory only. The list is kept on globalThis so that pages
// and server actions share one copy; it resets when the server restarts.
const globalStore = globalThis as typeof globalThis & {
  __supportDeskTickets?: Ticket[];
};

function getTickets(): Ticket[] {
  const existing = globalStore.__supportDeskTickets;
  if (existing) return existing;
  const fresh = [...sampleTickets];
  globalStore.__supportDeskTickets = fresh;
  return fresh;
}

export const tickets: Ticket[] = getTickets();

export function addTicket(input: {
  title: string;
  description: string;
  priority: TicketPriority;
}): Ticket {
  const id = tickets.reduce((max, ticket) => Math.max(max, ticket.id), 100) + 1;
  const ticket: Ticket = {
    id,
    title: input.title,
    description: input.description,
    status: "Open",
    priority: input.priority,
  };
  tickets.push(ticket);
  return ticket;
}
