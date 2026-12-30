import { test } from "node:test";
import assert from "node:assert/strict";
import { searchTickets } from "./search.ts";
import type { Ticket } from "@/lib/tickets";

// A small list that stands in for the database.
const tickets: Ticket[] = [
  {
    id: 1,
    title: "WiFi not working in the dormitory",
    description: "Students in Building C cannot connect to the campus WiFi.",
    status: "Open",
    priority: "High",
    assigned_to: null,
    created_at: "2026-12-28T09:00:00.000Z",
  },
  {
    id: 2,
    title: "Lab computer will not boot",
    description: "One workstation shows a blue screen on startup.",
    status: "In progress",
    priority: "High",
    assigned_to: null,
    created_at: "2026-12-28T09:30:00.000Z",
  },
  {
    id: 3,
    title: "Password reset for the student portal",
    description: "A staff member is locked out after a password change.",
    status: "Closed",
    priority: "Low",
    assigned_to: null,
    created_at: "2026-12-28T10:00:00.000Z",
  },
];

test('searching "lab" finds the ticket with "Lab" in its title, and only that one', () => {
  const found = searchTickets(tickets, "lab");

  assert.equal(found.length, 1);
  assert.equal(found[0].id, 2);
  assert.equal(found[0].title, "Lab computer will not boot");
});

test("an empty search returns every ticket", () => {
  assert.equal(searchTickets(tickets, "").length, 3);
});
