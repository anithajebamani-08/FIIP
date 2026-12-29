import type { TicketStatus } from "@/lib/tickets";

const statusStyles: Record<TicketStatus, string> = {
  Open: "bg-blue-600 text-white",
  "In progress": "bg-blue-100 text-blue-700",
  Closed: "border border-blue-200 bg-white text-blue-600",
};

export default function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
