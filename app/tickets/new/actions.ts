"use server";

import { redirect } from "next/navigation";
import { addTicket, type TicketPriority } from "@/lib/tickets";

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

  if (title === "") {
    return { error: "Please enter a title" };
  }

  const priority: TicketPriority =
    priorityValue === "Medium" || priorityValue === "High"
      ? priorityValue
      : "Low";

  addTicket({ title, description, priority });

  redirect("/");
}
