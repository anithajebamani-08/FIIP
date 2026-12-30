import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import SettingsForm from "@/components/settings-form";
import { fetchProviders, type AiProviderPublic } from "@/app/api/ai/db";

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-white">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          Back to list
        </Link>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-blue-700">
          AI Settings
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Choose the provider, paste its API key and pick a model. The key is
          encrypted on the server; only its last 4 characters are kept to show.
        </p>

        <Suspense
          fallback={
            <div className="mt-6 rounded-xl border border-blue-100 p-6">
              <p className="text-sm text-zinc-600">Loading settings...</p>
            </div>
          }
        >
          <SettingsContent />
        </Suspense>
      </main>
    </div>
  );
}

async function SettingsContent() {
  await connection();

  let providers: AiProviderPublic[] | null = null;
  try {
    providers = await fetchProviders();
  } catch {
    providers = null;
  }

  if (providers === null) {
    return (
      <div className="mt-6 rounded-xl border border-blue-100 p-6">
        <p className="text-sm text-zinc-600">Could not load AI settings</p>
        <p className="mt-2 text-xs text-zinc-500">
          If this is a new database, run db/ai.sql in the Supabase SQL editor
          first.
        </p>
      </div>
    );
  }

  return <SettingsForm initialProviders={providers} />;
}
