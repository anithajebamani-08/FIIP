import { insertTicket, fetchTickets } from "./db";
import { sendTicketRaisedEmail } from "@/lib/email";
import type { TicketPriority } from "@/lib/tickets";

// GET /api/tickets -> every ticket, straight from the database.
export async function GET() {
  try {
    const tickets = await fetchTickets();
    return Response.json({ tickets });
  } catch {
    return Response.json(
      { error: "Could not load tickets" },
      { status: 500 }
    );
  }
}

// POST /api/tickets -> creates a ticket. The title is refused here too,
// not only in the form.
export async function POST(request: Request) {
  let body: Record<string, unknown> | null = null;

  try {
    body = (await request.json()) as Record<string, unknown> | null;
  } catch {
    return Response.json({ error: "Please enter a title" }, { status: 400 });
  }

  const title = String(body?.title ?? "").trim();

  if (title === "") {
    return Response.json({ error: "Please enter a title" }, { status: 400 });
  }

  const description = String(body?.description ?? "").trim();
  const priorityValue = String(body?.priority ?? "");
  const priority: TicketPriority =
    priorityValue === "Medium" || priorityValue === "High"
      ? priorityValue
      : "Low";

  try {
    const ticket = await insertTicket({ title, description, priority });
    // Saved first, then emailed. A failed email keeps the ticket.
    await sendTicketRaisedEmail(ticket);
    return Response.json({ ticket }, { status: 201 });
  } catch {
    return Response.json(
      { error: "Could not save the ticket" },
      { status: 500 }
    );
  }
}
