"use client";

import { useState } from "react";
import StatusBadge from "@/components/status-badge";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type Reply,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
  type User,
} from "@/lib/tickets";

type Note = { kind: "ok" | "error"; text: string } | null;

const selectClass =
  "mt-1 w-full rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm text-zinc-700 focus:border-blue-500 focus:outline-none";
const inputClass =
  "mt-1 w-full rounded-lg border border-blue-100 bg-white px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none";
const primaryButton =
  "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60";
const secondaryButton =
  "rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60";

function noteClass(kind: "ok" | "error"): string {
  return kind === "ok"
    ? "text-sm text-blue-700"
    : "text-sm text-red-600";
}

// Same text on the server and in the browser, so the page never changes
// when it wakes up.
function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().slice(0, 16).replace("T", " ") + " UTC";
}

export default function TicketDetails({
  ticket: initialTicket,
  users,
  replies: initialReplies,
}: {
  ticket: Ticket;
  users: User[];
  replies: Reply[];
}) {
  const [ticket, setTicket] = useState<Ticket>(initialTicket);
  const [replies, setReplies] = useState<Reply[]>(initialReplies);

  // Working on the ticket.
  const [status, setStatus] = useState<TicketStatus>(initialTicket.status);
  const [priority, setPriority] = useState<TicketPriority>(
    initialTicket.priority
  );
  const [assignedTo, setAssignedTo] = useState<string>(
    initialTicket.assigned_to === null
      ? ""
      : String(initialTicket.assigned_to)
  );
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<Note>(null);

  // Replies.
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyNote, setReplyNote] = useState<Note>(null);

  // AI suggestion.
  const [suggesting, setSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<TicketPriority | null>(null);
  const [suggestNote, setSuggestNote] = useState<Note>(null);

  const assignedName =
    ticket.assigned_to === null
      ? "Nobody"
      : (users.find((user) => user.id === ticket.assigned_to)?.name ??
        "Nobody");

  async function saveTicket() {
    setSaving(true);
    setSaveNote(null);

    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          priority,
          assigned_to: assignedTo === "" ? null : Number(assignedTo),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ticket?: Ticket;
        error?: string;
      } | null;

      if (!res.ok || !data?.ticket) {
        setSaveNote({
          kind: "error",
          text: data?.error ?? "Could not save the ticket",
        });
        return;
      }

      const saved = data.ticket;
      setTicket(saved);
      setStatus(saved.status);
      setPriority(saved.priority);
      setAssignedTo(
        saved.assigned_to === null ? "" : String(saved.assigned_to)
      );
      setSaveNote({ kind: "ok", text: "Ticket saved." });
    } catch {
      setSaveNote({ kind: "error", text: "Could not save the ticket" });
    } finally {
      setSaving(false);
    }
  }

  async function sendReply() {
    setSending(true);
    setReplyNote(null);

    try {
      const res = await fetch(`/api/tickets/${ticket.id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: replyText }),
      });
      const data = (await res.json().catch(() => null)) as {
        reply?: Reply;
        emailed?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.reply) {
        setReplyNote({
          kind: "error",
          text: data?.error ?? "Could not save the reply",
        });
        return;
      }

      const savedReply = data.reply;
      setReplies((old) => [...old, savedReply]);
      setReplyText("");

      if (data.emailed) {
        setReplyNote({ kind: "ok", text: "Reply saved and emailed." });
      } else {
        setReplyNote({
          kind: "error",
          text: "Reply saved, but the email could not be sent.",
        });
      }
    } catch {
      setReplyNote({ kind: "error", text: "Could not save the reply" });
    } finally {
      setSending(false);
    }
  }

  async function suggestPriority() {
    setSuggesting(true);
    setSuggestion(null);
    setSuggestNote(null);

    try {
      const res = await fetch(`/api/tickets/${ticket.id}/suggest`, {
        method: "POST",
      });
      const data = (await res.json().catch(() => null)) as {
        priority?: TicketPriority;
        error?: string;
      } | null;

      if (!res.ok || !data?.priority) {
        setSuggestNote({
          kind: "error",
          text: data?.error ?? "The AI could not suggest a priority.",
        });
        return;
      }

      setSuggestion(data.priority);
    } catch {
      setSuggestNote({
        kind: "error",
        text: "Could not reach the server. Please try again.",
      });
    } finally {
      setSuggesting(false);
    }
  }

  // Only fills the Priority box. Nothing is saved until Save is clicked.
  function applySuggestion() {
    if (!suggestion) return;
    setPriority(suggestion);
    setSuggestion(null);
    setSuggestNote({
      kind: "ok",
      text: `Priority set to ${suggestion}. Click Save to keep it.`,
    });
  }

  return (
    <div className="mt-6 flex flex-col gap-6">
      <div className="rounded-xl border border-blue-100 p-6">
        <h1 className="text-3xl font-semibold tracking-tight text-blue-700">
          {ticket.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <StatusBadge status={ticket.status} />
          <span className="text-sm text-zinc-700">
            Priority: <span className="font-medium">{ticket.priority}</span>
          </span>
          <span className="text-sm text-zinc-700">
            Assigned to: <span className="font-medium">{assignedName}</span>
          </span>
        </div>
        <p className="mt-4 text-sm text-zinc-600">{ticket.description}</p>
      </div>

      <div className="rounded-xl border border-blue-100 p-6">
        <h2 className="text-lg font-semibold text-blue-700">
          Work on this ticket
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-zinc-900"
            >
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TicketStatus)}
              className={selectClass}
            >
              {TICKET_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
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
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
              className={selectClass}
            >
              {TICKET_PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="assigned"
              className="block text-sm font-medium text-zinc-900"
            >
              Assigned to
            </label>
            <select
              id="assigned"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className={selectClass}
            >
              <option value="">Nobody</option>
              {users.map((user) => (
                <option key={user.id} value={String(user.id)}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={saveTicket}
            disabled={saving}
            className={primaryButton}
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
          <button
            type="button"
            onClick={suggestPriority}
            disabled={suggesting}
            className={secondaryButton}
          >
            {suggesting ? "Thinking..." : "Suggest"}
          </button>
          {suggestion ? (
            <span className="flex items-center gap-2 text-sm text-zinc-700">
              Suggested priority:{" "}
              <span className="font-semibold text-blue-700">
                {suggestion}
              </span>
              <button
                type="button"
                onClick={applySuggestion}
                className={secondaryButton}
              >
                Use
              </button>
            </span>
          ) : null}
        </div>

        {saveNote ? (
          <p className={`mt-3 ${noteClass(saveNote.kind)}`}>{saveNote.text}</p>
        ) : null}
        {suggestNote ? (
          <p className={`mt-1 ${noteClass(suggestNote.kind)}`}>
            {suggestNote.text}
          </p>
        ) : null}
      </div>

      <div className="rounded-xl border border-blue-100 p-6">
        <h2 className="text-lg font-semibold text-blue-700">Replies</h2>

        <div className="mt-4">
          <label
            htmlFor="reply"
            className="block text-sm font-medium text-zinc-900"
          >
            Reply
          </label>
          <textarea
            id="reply"
            rows={3}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a reply for the staff"
            className={`${inputClass} resize-y`}
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={sendReply}
              disabled={sending}
              className={primaryButton}
            >
              {sending ? "Sending..." : "Send"}
            </button>
            {replyNote ? (
              <p className={noteClass(replyNote.kind)}>{replyNote.text}</p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          {replies.length === 0 ? (
            <p className="text-sm text-zinc-500">No replies yet.</p>
          ) : (
            replies.map((reply) => (
              <div
                key={reply.id}
                className="rounded-lg border border-blue-100 bg-blue-50 p-4"
              >
                <p className="text-sm whitespace-pre-wrap text-zinc-800">
                  {reply.body}
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  {formatTime(reply.created_at)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
