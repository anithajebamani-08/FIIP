import { cleanAddress, isAiProviderName, presetAddress } from "@/lib/ai";

// POST /api/settings/check -> asks the provider for its model names, using
// GET {address}/models. The key is only used for this one request; it is
// never saved, logged or sent back.
export async function POST(request: Request) {
  let body: Record<string, unknown> | null = null;

  try {
    body = (await request.json()) as Record<string, unknown> | null;
  } catch {
    body = null;
  }

  if (!body || typeof body !== "object") {
    return Response.json(
      { error: "Could not check the key" },
      { status: 400 }
    );
  }

  const name = body.name;
  const address = isAiProviderName(name)
    ? (presetAddress(name) ?? cleanAddress(String(body.address ?? "")))
    : cleanAddress(String(body.address ?? ""));

  if (!address) {
    return Response.json(
      { error: "Address must start with https://" },
      { status: 400 }
    );
  }

  const key = String(body.key ?? "").trim();

  if (key === "") {
    return Response.json({ error: "Please paste the API key" }, { status: 400 });
  }

  let response: Response;

  try {
    response = await fetch(`${address}/models`, {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return Response.json(
        { error: "The provider took too long to answer" },
        { status: 504 }
      );
    }

    return Response.json(
      { error: "Could not reach the provider. Check the address." },
      { status: 502 }
    );
  }

  if (response.status === 401 || response.status === 403) {
    return Response.json(
      { error: "The API key was refused by the provider" },
      { status: 400 }
    );
  }

  if (!response.ok) {
    return Response.json(
      { error: `The provider answered with an error (${response.status})` },
      { status: 502 }
    );
  }

  let data: unknown = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  const list = (data as { data?: unknown } | null)?.data;
  const models = Array.isArray(list)
    ? list
        .map((item) =>
          item && typeof item === "object"
            ? (item as { id?: unknown }).id
            : null
        )
        .filter((id): id is string => typeof id === "string" && id !== "")
    : [];

  if (models.length === 0) {
    return Response.json(
      { error: "No models were returned for this key" },
      { status: 502 }
    );
  }

  return Response.json({ models: Array.from(new Set(models)).sort() });
}
