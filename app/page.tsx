import StatusBadge from "@/components/status-badge";
import { tickets } from "@/lib/tickets";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight text-blue-700">
          Support Desk
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Report problems like WiFi not working and track their progress.
        </p>

        <div className="mt-8 overflow-hidden rounded-xl border border-blue-100">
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
              {tickets.map((ticket) => (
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
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
