import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import TicketList from "@/components/ticket-list";
import { fetchTickets } from "@/app/api/tickets/db";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight text-blue-700">
            Support Desk
          </h1>
          <Link
            href="/tickets/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            New Ticket
          </Link>
        </div>
        <p className="mt-2 text-sm text-zinc-600">
          Report problems like WiFi not working and track their progress.
        </p>

        <Suspense
          fallback={
            <div className="mt-8 rounded-xl border border-blue-100 px-4 py-8 text-center text-sm text-zinc-500">
              Loading tickets...
            </div>
          }
        >
          <TicketSection />
        </Suspense>
      </main>
    </div>
  );
}

async function TicketSection() {
  await connection();

  try {
    const tickets = await fetchTickets();
    return <TicketList tickets={tickets} />;
  } catch {
    return (
      <div className="mt-8 rounded-xl border border-blue-100 px-4 py-8 text-center text-sm text-zinc-500">
        Could not load tickets
      </div>
    );
  }
}
