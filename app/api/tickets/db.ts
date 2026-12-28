import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { NewTicketInput, Reply, Ticket } from "@/lib/tickets";

// Supabase is only ever used from the server, and only from this folder
// (app/api/tickets). The connection details come from .env.local and are
// never printed.

let client: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL or SUPABASE_SECRET_KEY is missing from .env.local"
    );
  }

  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

// Writes the real reason to the terminal, then rethrows so the caller can
// show a short message instead of the details.
function logFailure(action: string, error: unknown): Error {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`[support-desk] ${action} failed: ${reason}`);
  return error instanceof Error ? error : new Error(reason);
}

const TICKET_COLUMNS =
  "id, title, description, status, priority, assigned_to, created_at";

export async function fetchTickets(): Promise<Ticket[]> {
  try {
    const { data, error } = await getSupabase()
      .from("tickets")
      .select(TICKET_COLUMNS)
      .order("id", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []) as Ticket[];
  } catch (error) {
    throw logFailure("fetchTickets", error);
  }
}

export async function fetchTicket(id: number): Promise<Ticket | null> {
  try {
    const { data, error } = await getSupabase()
      .from("tickets")
      .select(TICKET_COLUMNS)
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data as Ticket | null;
  } catch (error) {
    throw logFailure("fetchTicket", error);
  }
}

export async function insertTicket(input: NewTicketInput): Promise<Ticket> {
  try {
    const { data, error } = await getSupabase()
      .from("tickets")
      .insert({
        title: input.title,
        description: input.description,
        status: "Open",
        priority: input.priority,
        assigned_to: null,
      })
      .select(TICKET_COLUMNS)
      .single();

    if (error) throw new Error(error.message);
    return data as Ticket;
  } catch (error) {
    throw logFailure("insertTicket", error);
  }
}

export async function insertReply(input: {
  ticketId: number;
  body: string;
}): Promise<Reply> {
  try {
    const { data, error } = await getSupabase()
      .from("replies")
      .insert({ ticket_id: input.ticketId, body: input.body })
      .select("id, ticket_id, body, created_at")
      .single();

    if (error) throw new Error(error.message);
    return data as Reply;
  } catch (error) {
    throw logFailure("insertReply", error);
  }
}
