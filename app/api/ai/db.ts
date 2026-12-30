import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The ai_providers table is only ever read or written on the server.
// `secret` holds the encrypted API key; `hint` holds its last 4 characters.
// The full key is never selected for the page: only fetchActiveProvider()
// reads `secret`, and only the Suggest route uses it.
// The connection details come from .env.local and are never printed.

export type AiProviderRow = {
  name: string;
  address: string;
  model: string;
  secret: string;
  hint: string;
  active: boolean;
};

// What the page and the API are allowed to see.
export type AiProviderPublic = {
  name: string;
  model: string;
  hint: string;
  active: boolean;
};

const PUBLIC_COLUMNS = "name, model, hint, active";

let client: SupabaseClient | null = null;

function getSupabase(): SupabaseClient {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL or SUPABASE_SECRET_KEY is missing from .env.local"
    );
  }

  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

function logFailure(action: string, error: unknown): Error {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`[support-desk] ${action} failed: ${reason}`);
  return error instanceof Error ? error : new Error(reason);
}

export async function fetchProviders(): Promise<AiProviderPublic[]> {
  try {
    const { data, error } = await getSupabase()
      .from("ai_providers")
      .select(PUBLIC_COLUMNS)
      .order("name", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []) as AiProviderPublic[];
  } catch (error) {
    throw logFailure("fetchProviders", error);
  }
}

// Only the Suggest route calls this: it needs the address, model and secret.
export async function fetchActiveProvider(): Promise<AiProviderRow | null> {
  try {
    const { data, error } = await getSupabase()
      .from("ai_providers")
      .select("name, address, model, secret, hint, active")
      .eq("active", true)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data as AiProviderRow | null;
  } catch (error) {
    throw logFailure("fetchActiveProvider", error);
  }
}

// Adds the provider, or updates it when the name is already saved.
// On an update the old `active` value is kept.
export async function saveProvider(input: {
  name: string;
  address: string;
  model: string;
  secret: string;
  hint: string;
}): Promise<void> {
  try {
    const supabase = getSupabase();
    const { data: existing, error: findError } = await supabase
      .from("ai_providers")
      .select("name")
      .eq("name", input.name)
      .maybeSingle();

    if (findError) throw new Error(findError.message);

    if (existing) {
      const { error } = await supabase
        .from("ai_providers")
        .update({
          address: input.address,
          model: input.model,
          secret: input.secret,
          hint: input.hint,
        })
        .eq("name", input.name);

      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase.from("ai_providers").insert({
        name: input.name,
        address: input.address,
        model: input.model,
        secret: input.secret,
        hint: input.hint,
        active: false,
      });

      if (error) throw new Error(error.message);
    }
  } catch (error) {
    throw logFailure("saveProvider", error);
  }
}

// Only one provider is active at a time. Returns false when the name is not saved.
export async function setActiveProvider(name: string): Promise<boolean> {
  try {
    const supabase = getSupabase();
    const { data: found, error: findError } = await supabase
      .from("ai_providers")
      .select("name")
      .eq("name", name)
      .maybeSingle();

    if (findError) throw new Error(findError.message);
    if (!found) return false;

    const { error: offError } = await supabase
      .from("ai_providers")
      .update({ active: false })
      .eq("active", true);

    if (offError) throw new Error(offError.message);

    const { error: onError } = await supabase
      .from("ai_providers")
      .update({ active: true })
      .eq("name", name);

    if (onError) throw new Error(onError.message);
    return true;
  } catch (error) {
    throw logFailure("setActiveProvider", error);
  }
}

export async function turnOffAi(): Promise<void> {
  try {
    const { error } = await getSupabase()
      .from("ai_providers")
      .update({ active: false })
      .eq("active", true);

    if (error) throw new Error(error.message);
  } catch (error) {
    throw logFailure("turnOffAi", error);
  }
}

export async function removeProvider(name: string): Promise<void> {
  try {
    const { error } = await getSupabase()
      .from("ai_providers")
      .delete()
      .eq("name", name);

    if (error) throw new Error(error.message);
  } catch (error) {
    throw logFailure("removeProvider", error);
  }
}
