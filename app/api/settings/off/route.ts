import { fetchProviders, turnOffAi } from "@/app/api/ai/db";

// POST /api/settings/off -> no provider is active, so AI is off.
export async function POST() {
  try {
    await turnOffAi();
    const providers = await fetchProviders();
    return Response.json({ providers });
  } catch {
    return Response.json({ error: "Could not turn AI off" }, { status: 500 });
  }
}
