import { fetchProviders, setActiveProvider } from "@/app/api/ai/db";
import { isAiProviderName } from "@/lib/ai";

// POST /api/settings/use -> makes one saved provider the only active one.
export async function POST(request: Request) {
  let body: Record<string, unknown> | null = null;

  try {
    body = (await request.json()) as Record<string, unknown> | null;
  } catch {
    body = null;
  }

  const name = body?.name;

  if (!isAiProviderName(name)) {
    return Response.json({ error: "Please choose a provider" }, { status: 400 });
  }

  try {
    const found = await setActiveProvider(name);

    if (!found) {
      return Response.json(
        { error: "That provider is not saved" },
        { status: 404 }
      );
    }

    const providers = await fetchProviders();
    return Response.json({ providers });
  } catch {
    return Response.json(
      { error: "Could not change the active provider" },
      { status: 500 }
    );
  }
}
