"use client";

import { useState } from "react";
import { AI_PROVIDERS, type AiProviderName } from "@/lib/ai";

type SavedProvider = {
  name: string;
  model: string;
  hint: string;
  active: boolean;
};

type Note = { kind: "ok" | "error"; text: string } | null;

const inputClass =
  "mt-1 w-full rounded-lg border border-blue-100 bg-white px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none";
const selectClass =
  "mt-1 w-full rounded-lg border border-blue-100 bg-white px-3 py-2 text-sm text-zinc-700 focus:border-blue-500 focus:outline-none";
const primaryButton =
  "rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60";
const secondaryButton =
  "rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-60";

function noteClass(kind: "ok" | "error"): string {
  return kind === "ok" ? "text-sm text-blue-700" : "text-sm text-red-600";
}

function initialAddress(name: AiProviderName): string {
  const found = AI_PROVIDERS.find((provider) => provider.name === name);
  return found ? found.address : "";
}

export default function SettingsForm({
  initialProviders,
}: {
  initialProviders: SavedProvider[];
}) {
  const [providers, setProviders] = useState<SavedProvider[]>(
    initialProviders
  );
  const [listNote, setListNote] = useState<Note>(null);
  const [listBusy, setListBusy] = useState<string | null>(null);

  // Add or update form.
  const [providerName, setProviderName] = useState<AiProviderName>("Victopia");
  const [address, setAddress] = useState(initialAddress("Victopia"));
  const [apiKey, setApiKey] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [model, setModel] = useState("");
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<Note>(null);

  function chooseProvider(name: AiProviderName) {
    setProviderName(name);
    // Choosing a provider fills in its address. "Other" is typed by staff.
    setAddress(initialAddress(name));
    setModels([]);
    setModel("");
    setNote(null);
  }

  async function checkKey() {
    setChecking(true);
    setNote(null);
    setModels([]);

    try {
      const res = await fetch("/api/settings/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: providerName, address, key: apiKey }),
      });
      const data = (await res.json().catch(() => null)) as {
        models?: string[];
        error?: string;
      } | null;

      if (!res.ok || !data?.models) {
        setNote({
          kind: "error",
          text: data?.error ?? "Could not check the key",
        });
        return;
      }

      setModels(data.models);
      setNote({
        kind: "ok",
        text: `Found ${data.models.length} model${data.models.length === 1 ? "" : "s"}. Choose one below.`,
      });
    } catch {
      setNote({
        kind: "error",
        text: "Could not check the key. Please try again.",
      });
    } finally {
      setChecking(false);
    }
  }

  async function saveKey() {
    if (model.trim() === "") {
      setNote({ kind: "error", text: "Choose a model first" });
      return;
    }

    setSaving(true);
    setNote(null);

    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: providerName,
          address,
          model,
          key: apiKey,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        providers?: SavedProvider[];
        error?: string;
      } | null;

      if (!res.ok || !data?.providers) {
        setNote({
          kind: "error",
          text: data?.error ?? "Could not save the settings",
        });
        return;
      }

      setProviders(data.providers);
      setApiKey("");
      setModels([]);

      const saved = data.providers.find((p) => p.name === providerName);
      setNote({
        kind: "ok",
        text: saved
          ? `Saved ${providerName}. The key ends with ${saved.hint}.`
          : `Saved ${providerName}.`,
      });
    } catch {
      setNote({
        kind: "error",
        text: "Could not save the settings. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function activateProvider(name: string) {
    setListBusy(name);
    setListNote(null);

    try {
      const res = await fetch("/api/settings/use", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = (await res.json().catch(() => null)) as {
        providers?: SavedProvider[];
        error?: string;
      } | null;

      if (!res.ok || !data?.providers) {
        setListNote({
          kind: "error",
          text: data?.error ?? "Could not change the active provider",
        });
        return;
      }

      setProviders(data.providers);
      setListNote({ kind: "ok", text: `${name} is now active.` });
    } catch {
      setListNote({
        kind: "error",
        text: "Could not change the active provider. Please try again.",
      });
    } finally {
      setListBusy(null);
    }
  }

  async function turnOff() {
    setListBusy("__off__");
    setListNote(null);

    try {
      const res = await fetch("/api/settings/off", { method: "POST" });
      const data = (await res.json().catch(() => null)) as {
        providers?: SavedProvider[];
        error?: string;
      } | null;

      if (!res.ok || !data?.providers) {
        setListNote({
          kind: "error",
          text: data?.error ?? "Could not turn AI off",
        });
        return;
      }

      setProviders(data.providers);
      setListNote({ kind: "ok", text: "AI is off. No provider is active." });
    } catch {
      setListNote({
        kind: "error",
        text: "Could not turn AI off. Please try again.",
      });
    } finally {
      setListBusy(null);
    }
  }

  async function removeProvider(name: string) {
    setListBusy(name);
    setListNote(null);

    try {
      const res = await fetch(
        `/api/settings?name=${encodeURIComponent(name)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => null)) as {
        providers?: SavedProvider[];
        error?: string;
      } | null;

      if (!res.ok || !data?.providers) {
        setListNote({
          kind: "error",
          text: data?.error ?? "Could not remove the provider",
        });
        return;
      }

      setProviders(data.providers);
      setListNote({ kind: "ok", text: `Removed ${name}.` });
    } catch {
      setListNote({
        kind: "error",
        text: "Could not remove the provider. Please try again.",
      });
    } finally {
      setListBusy(null);
    }
  }

  const anyActive = providers.some((provider) => provider.active);

  return (
    <div className="mt-6 flex flex-col gap-6">
      <div className="rounded-xl border border-blue-100 p-6">
        <h2 className="text-lg font-semibold text-blue-700">
          Saved providers
        </h2>

        {providers.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">
            No providers saved yet.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {providers.map((provider) => (
              <div
                key={provider.name}
                className="flex flex-col gap-3 rounded-lg border border-blue-100 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="text-sm text-zinc-800">
                  <p className="font-medium text-zinc-900">
                    {provider.name}
                    {provider.active ? (
                      <span className="ml-2 inline-flex items-center rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-medium text-white">
                        Active
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-zinc-600">
                    Model: <span className="font-medium">{provider.model}</span>
                  </p>
                  <p className="mt-0.5 text-zinc-500">
                    Key ends with{" "}
                    <span className="font-medium text-zinc-700">
                      {provider.hint}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!provider.active ? (
                    <button
                      type="button"
                      onClick={() => activateProvider(provider.name)}
                      disabled={listBusy !== null}
                      className={secondaryButton}
                    >
                      Use this
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => removeProvider(provider.name)}
                    disabled={listBusy !== null}
                    className={secondaryButton}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={turnOff}
            disabled={listBusy !== null || !anyActive}
            className={secondaryButton}
          >
            Turn AI off
          </button>
          {listNote ? (
            <p className={noteClass(listNote.kind)}>{listNote.text}</p>
          ) : null}
        </div>
      </div>

      <div className="rounded-xl border border-blue-100 p-6">
        <h2 className="text-lg font-semibold text-blue-700">
          Add or update a provider
        </h2>

        {/* autoComplete off and non-login field names: the browser must not
            offer a saved email or password for Model or API key. */}
        <form
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            void saveKey();
          }}
          className="mt-4 flex flex-col gap-5"
        >
          <div>
            <label
              htmlFor="provider"
              className="block text-sm font-medium text-zinc-900"
            >
              Provider
            </label>
            <select
              id="provider"
              name="ai-provider"
              value={providerName}
              onChange={(e) =>
                chooseProvider(e.target.value as AiProviderName)
              }
              className={selectClass}
            >
              {AI_PROVIDERS.map((provider) => (
                <option key={provider.name} value={provider.name}>
                  {provider.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="address"
              className="block text-sm font-medium text-zinc-900"
            >
              Address
            </label>
            <input
              id="address"
              name="ai-address"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              readOnly={providerName !== "Other"}
              placeholder="https://..."
              className={`${inputClass} read-only:bg-blue-50`}
            />
            {providerName !== "Other" ? (
              <p className="mt-1 text-xs text-zinc-500">
                Filled in for {providerName}.
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="api-key"
              className="block text-sm font-medium text-zinc-900"
            >
              API key
            </label>
            <input
              id="api-key"
              name="ai-key"
              type="password"
              autoComplete="new-password"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Paste the API key"
              className={inputClass}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={checkKey}
              disabled={checking || saving}
              className={secondaryButton}
            >
              {checking ? "Checking..." : "Check key"}
            </button>
            {note ? (
              <p className={noteClass(note.kind)}>{note.text}</p>
            ) : null}
          </div>

          {models.length > 0 ? (
            <div>
              <label
                htmlFor="model-choice"
                className="block text-sm font-medium text-zinc-900"
              >
                Model names from the provider
              </label>
              <select
                id="model-choice"
                size={Math.min(models.length, 6)}
                value={models.includes(model) ? model : ""}
                onChange={(e) => setModel(e.target.value)}
                className={selectClass}
              >
                <option value="">Choose a model</option>
                {models.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label
              htmlFor="model"
              className="block text-sm font-medium text-zinc-900"
            >
              Model
            </label>
            <input
              id="model"
              name="ai-model"
              type="text"
              autoComplete="off"
              spellCheck={false}
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="Check the key, then choose a model"
              className={inputClass}
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={saving || checking}
              className={primaryButton}
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
