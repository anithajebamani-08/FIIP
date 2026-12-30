// The AI providers the Settings page offers. All of them speak the OpenAI
// chat completions format. "Other" has no preset address: staff type it.

export const AI_PROVIDERS = [
  { name: "Victopia", address: "https://llm.victopialabs.com/v1" },
  {
    name: "Gemini",
    address: "https://generativelanguage.googleapis.com/v1beta/openai",
  },
  { name: "Other", address: "" },
] as const;

export type AiProviderName = (typeof AI_PROVIDERS)[number]["name"];

export const AI_PROVIDER_NAMES: readonly AiProviderName[] = [
  "Victopia",
  "Gemini",
  "Other",
];

export function isAiProviderName(value: unknown): value is AiProviderName {
  return (
    typeof value === "string" &&
    (AI_PROVIDER_NAMES as readonly string[]).includes(value)
  );
}

// The address that belongs to a preset provider. "Other" has none.
export function presetAddress(name: AiProviderName): string | null {
  if (name === "Other") return null;
  const found = AI_PROVIDERS.find((provider) => provider.name === name);
  return found ? found.address : null;
}

// Only addresses that start with https:// are accepted. A trailing slash is
// removed so "{address}/models" and "{address}/chat/completions" stay clean.
export function cleanAddress(value: string): string | null {
  const address = value.trim().replace(/\/+$/, "");
  if (!address.startsWith("https://")) return null;

  try {
    const url = new URL(address);
    if (url.protocol !== "https:" || url.hostname === "") return null;
  } catch {
    return null;
  }

  return address;
}
