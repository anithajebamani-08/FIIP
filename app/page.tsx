import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import TicketList from "@/components/ticket-list";
import { fetchTickets } from "@/app/api/tickets/db";
import type { Ticket } from "@/lib/tickets";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight text-blue-700">
            Support Desk
          </h1>
          <div className="flex items-center gap-2">
            <Link
              href="/settings"
              className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              Settings
            </Link>
            <Link
              href="/tickets/new"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              New Ticket
            </Link>
          </div>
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

  // Only the fetch sits inside the try/catch. React renders the element we
  // return afterwards, so JSX built inside the try would never be caught here.
  let tickets: Ticket[] | null = null;
  try {
    tickets = await fetchTickets();
  } catch {
    tickets = null;
  }

  if (tickets === null) {
    return (
      <div className="mt-8 rounded-xl border border-blue-100 px-4 py-8 text-center text-sm text-zinc-500">
        Could not load tickets
      </div>
    );
  }

  return <TicketList tickets={tickets} />;
}
