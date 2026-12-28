import { insertReply } from "@/app/api/tickets/db";
import { sendTicketAnsweredEmail } from "@/lib/email";

// POST /api/tickets/101/replies -> saves the reply, then emails about it.
export async function POST(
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
    return Response.json({ error: "Please enter a reply" }, { status: 400 });
  }

  const text = String(body?.body ?? "").trim();

  if (text === "") {
    return Response.json({ error: "Please enter a reply" }, { status: 400 });
  }

  // Saved first.
  let reply;
  try {
    reply = await insertReply({ ticketId, body: text });
  } catch {
    return Response.json(
      { error: "Could not save the reply" },
      { status: 500 }
    );
  }

  // Then emailed. A failed email keeps the reply.
  await sendTicketAnsweredEmail(ticketId, text);

  return Response.json({ reply }, { status: 201 });
}
