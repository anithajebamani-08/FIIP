import { fetchTicket, updateTicket, userExists } from "../db";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketPriority,
  type TicketStatus,
  type TicketUpdate,
} from "@/lib/tickets";

// GET /api/tickets/101 -> one ticket from the database.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ticketId = Number(id);

  if (!Number.isInteger(ticketId)) {
    return Response.json({ error: "Ticket not found" }, { status: 404 });
  }

  try {
    const ticket = await fetchTicket(ticketId);

    if (!ticket) {
      return Response.json({ error: "Ticket not found" }, { status: 404 });
    }

    return Response.json({ ticket });
  } catch {
    return Response.json(
      { error: "Could not load ticket" },
      { status: 500 }
    );
  }
}

// PATCH /api/tickets/101 -> changes status, priority or the person assigned.
// Every value is checked here, not only in the page.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ticketId = Number(id);

  if (!Number.isInteger(ticketId)) {
    return Response.json({ error: "Ticket not found" }, { status: 404 });
  }

  let body: Record<string, unknown> | null = null;

  try {
    body = (await request.json()) as Record<string, unknown> | null;
  } catch {
    body = null;
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Nothing to update" }, { status: 400 });
  }

  const patch: TicketUpdate = {};

  if ("status" in body) {
    const status = body.status;

    if (
      typeof status !== "string" ||
      !TICKET_STATUSES.includes(status as TicketStatus)
    ) {
      return Response.json(
        { error: "Please choose a valid status" },
        { status: 400 }
      );
    }

    patch.status = status as TicketStatus;
  }

  if ("priority" in body) {
    const priority = body.priority;

    if (
      typeof priority !== "string" ||
      !TICKET_PRIORITIES.includes(priority as TicketPriority)
    ) {
      return Response.json(
        { error: "Please choose a valid priority" },
        { status: 400 }
      );
    }

    patch.priority = priority as TicketPriority;
  }

  if ("assigned_to" in body) {
    const assigned = body.assigned_to;

    if (assigned === null) {
      // Nobody.
      patch.assigned_to = null;
    } else if (typeof assigned === "number" && Number.isInteger(assigned)) {
      let known = false;

      try {
        known = await userExists(assigned);
      } catch {
        return Response.json(
          { error: "Could not save the ticket" },
          { status: 500 }
        );
      }

      if (!known) {
        return Response.json(
          { error: "Please choose a valid person" },
          { status: 400 }
        );
      }

      patch.assigned_to = assigned;
    } else {
      return Response.json(
        { error: "Please choose a valid person" },
        { status: 400 }
      );
    }
  }

  if (Object.keys(patch).length === 0) {
    return Response.json({ error: "Nothing to update" }, { status: 400 });
  }

  try {
    const ticket = await updateTicket(ticketId, patch);

    if (!ticket) {
      return Response.json({ error: "Ticket not found" }, { status: 404 });
    }

    return Response.json({ ticket });
  } catch {
    return Response.json(
      { error: "Could not save the ticket" },
      { status: 500 }
    );
  }
}
