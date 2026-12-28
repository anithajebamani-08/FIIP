"use client";

import { useActionState, useState } from "react";
import { createTicket, type NewTicketState } from "./actions";
import type { TicketPriority } from "@/lib/tickets";

const initialState: NewTicketState = {};

export default function NewTicketPage() {
  const [state, formAction, pending] = useActionState(
    createTicket,
    initialState
  );
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("Low");

  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight text-blue-700">
          New Ticket
        </h1>

        <div className="mt-6 rounded-xl border border-blue-100 p-6">
          <form action={formAction} className="flex flex-col gap-5">
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-zinc-900"
              >
                Title
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-blue-100 bg-white px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none"
              />
              {state.error ? (
                <p className="mt-1 text-xs text-red-600">{state.error}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-zinc-900"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full resize-y rounded-lg border border-blue-100 bg-white px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="priority"
                className="block text-sm font-medium text-zinc-900"
              >
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
                className="mt-1 w-full rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm text-zinc-700 focus:border-blue-500 focus:outline-none sm:w-auto"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="self-start rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              Submit
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
