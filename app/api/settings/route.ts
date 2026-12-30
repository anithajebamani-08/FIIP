import { fetchProviders, removeProvider, saveProvider } from "@/app/api/ai/db";
import { cleanAddress, isAiProviderName, presetAddress } from "@/lib/ai";
import { encryptSecret } from "@/lib/crypto";

// GET /api/settings -> the saved providers. Only the name, model, the last 4
// characters of the key and whether it is active are ever returned.
export async function GET() {
  try {
    const providers = await fetchProviders();
    return Response.json({ providers });
  } catch {
    return Response.json(
      { error: "Could not load AI settings. Has db/ai.sql been run?" },
      { status: 500 }
    );
  }
}

// POST /api/settings -> saves a provider: the key is encrypted here on the
// server and only its last 4 characters are kept, in `hint`.
export async function POST(request: Request) {
  let body: Record<string, unknown> | null = null;

  try {
    body = (await request.json()) as Record<string, unknown> | null;
  } catch {
    body = null;
  }

  if (!body || typeof body !== "object") {
    return Response.json(
      { error: "Could not save the settings" },
      { status: 400 }
    );
  }

  const name = body.name;

  if (!isAiProviderName(name)) {
    return Response.json({ error: "Please choose a provider" }, { status: 400 });
  }

  // Preset providers always use their own address. "Other" must be https://.
  const address =
    presetAddress(name) ?? cleanAddress(String(body.address ?? ""));

  if (!address) {
    return Response.json(
      { error: "Address must start with https://" },
      { status: 400 }
    );
  }

  const model = String(body.model ?? "").trim();

  if (model === "") {
    return Response.json({ error: "Please choose a model" }, { status: 400 });
  }

  const key = String(body.key ?? "").trim();

  if (key.length < 8) {
    return Response.json(
      { error: "Please paste a valid API key" },
      { status: 400 }
    );
  }

  let secret: string;
  try {
    secret = encryptSecret(key);
  } catch {
    return Response.json(
      { error: "SETTINGS_SECRET must be 64 hex characters on the server" },
      { status: 500 }
    );
  }

  try {
    await saveProvider({
      name,
      address,
      model,
      secret,
      hint: key.slice(-4),
    });
    const providers = await fetchProviders();
    return Response.json({ providers });
  } catch {
    return Response.json(
      { error: "Could not save the settings. Has db/ai.sql been run?" },
      { status: 500 }
    );
  }
}

// DELETE /api/settings?name=Victopia -> removes a saved provider.
export async function DELETE(request: Request) {
  const name = new URL(request.url).searchParams.get("name") ?? "";

  if (!isAiProviderName(name)) {
    return Response.json({ error: "Please choose a provider" }, { status: 400 });
  }

  try {
    await removeProvider(name);
    const providers = await fetchProviders();
    return Response.json({ providers });
  } catch {
    return Response.json(
      { error: "Could not remove the provider" },
      { status: 500 }
    );
  }
}
