import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import TicketDetails from "@/components/ticket-details";
import { fetchReplies, fetchTicket, fetchUsers } from "@/app/api/tickets/db";
import type { Reply, Ticket, User } from "@/lib/tickets";

export default function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          Back to list
        </Link>

        <Suspense
          fallback={
            <div className="mt-6 rounded-xl border border-blue-100 p-6">
              <p className="text-sm text-zinc-600">Loading ticket...</p>
            </div>
          }
        >
          <TicketContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function TicketContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const ticketId = Number(id);

  if (!Number.isInteger(ticketId)) {
    return (
      <div className="mt-6 rounded-xl border border-blue-100 p-6">
        <p className="text-sm text-zinc-600">Ticket not found</p>
      </div>
    );
  }

  let ticket: Ticket | null = null;
  let users: User[] = [];
  let replies: Reply[] = [];

  try {
    ticket = await fetchTicket(ticketId);

    if (ticket) {
      [users, replies] = await Promise.all([
        fetchUsers(),
        fetchReplies(ticketId),
      ]);
    }
  } catch {
    return (
      <div className="mt-6 rounded-xl border border-blue-100 p-6">
        <p className="text-sm text-zinc-600">Could not load this ticket</p>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="mt-6 rounded-xl border border-blue-100 p-6">
        <p className="text-sm text-zinc-600">Ticket not found</p>
      </div>
    );
  }

  return <TicketDetails ticket={ticket} users={users} replies={replies} />;
}
