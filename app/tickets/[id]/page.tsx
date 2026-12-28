import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import StatusBadge from "@/components/status-badge";
import { fetchTicket } from "@/app/api/tickets/db";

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

  let ticket;
  try {
    ticket = await fetchTicket(ticketId);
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

  return (
    <div className="mt-6 rounded-xl border border-blue-100 p-6">
      <h1 className="text-3xl font-semibold tracking-tight text-blue-700">
        {ticket.title}
      </h1>
      <div className="mt-4 flex items-center gap-3">
        <StatusBadge status={ticket.status} />
        <span className="text-sm text-zinc-700">
          Priority: <span className="font-medium">{ticket.priority}</span>
        </span>
      </div>
      <p className="mt-4 text-sm text-zinc-600">{ticket.description}</p>
    </div>
  );
}
