"use server";

import { redirect } from "next/navigation";
import { insertTicket } from "@/app/api/tickets/db";
import { sendTicketRaisedEmail } from "@/lib/email";
import type { TicketPriority } from "@/lib/tickets";

export type NewTicketState = {
  error?: string;
};

export async function createTicket(
  _prevState: NewTicketState,
  formData: FormData
): Promise<NewTicketState> {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priorityValue = String(formData.get("priority") ?? "");

  // Refused on the server as well as in the form.
  if (title === "") {
    return { error: "Please enter a title" };
  }

  const priority: TicketPriority =
    priorityValue === "Medium" || priorityValue === "High"
      ? priorityValue
      : "Low";

  let ticket;
  try {
    ticket = await insertTicket({ title, description, priority });
  } catch {
    // The reason has already been written to the terminal.
    return { error: "Could not save the ticket" };
  }

  // Saved first, then emailed. A failed email keeps the ticket.
  await sendTicketRaisedEmail(ticket);

  redirect("/");
}
