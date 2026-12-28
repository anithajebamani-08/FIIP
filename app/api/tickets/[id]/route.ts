import { fetchTicket } from "../db";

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
