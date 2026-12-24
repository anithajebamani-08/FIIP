"use client";

import { useState } from "react";
import StatusBadge from "@/components/status-badge";
import { tickets, type TicketStatus } from "@/lib/tickets";

type StatusFilter = "All" | TicketStatus;

export default function Home() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("All");

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = ticket.title
      .toLowerCase()
      .includes(query.toLowerCase());
    const matchesStatus = status === "All" || ticket.status === status;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight text-blue-700">
          Support Desk
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Report problems like WiFi not working and track their progress.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title"
            aria-label="Search tickets by title"
            className="w-full rounded-lg border border-blue-100 bg-white px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none sm:flex-1"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="w-full rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm text-zinc-700 focus:border-blue-500 focus:outline-none sm:w-auto"
          >
            <option value="All">All</option>
            <option value="Open">Open</option>
            <option value="In progress">In progress</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-blue-100">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-blue-100 bg-blue-50">
                <th className="px-4 py-3 font-medium text-blue-700">ID</th>
                <th className="px-4 py-3 font-medium text-blue-700">Title</th>
                <th className="px-4 py-3 font-medium text-blue-700">Status</th>
                <th className="px-4 py-3 font-medium text-blue-700">Priority</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-sm text-zinc-500"
                  >
                    No tickets match your search
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-b border-blue-50 last:border-b-0"
                  >
                    <td className="px-4 py-3 align-top text-zinc-500">
                      {ticket.id}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="font-medium text-zinc-900">
                        {ticket.title}
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-500">
                        {ticket.description}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td className="px-4 py-3 align-top text-zinc-700">
                      {ticket.priority}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
