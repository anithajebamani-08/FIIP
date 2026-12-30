import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// API keys are stored encrypted with AES-256-GCM. The 32-byte key comes from
// SETTINGS_SECRET (64 hex characters) and is only ever read on the server.
// The stored text is "v1:<iv>:<tag>:<encrypted>", all in hex.

const PREFIX = "v1";

function getKey(): Buffer {
  const secret = process.env.SETTINGS_SECRET ?? "";

  if (!/^[0-9a-fA-F]{64}$/.test(secret)) {
    throw new Error(
      "SETTINGS_SECRET is missing or is not 64 hex characters"
    );
  }

  return Buffer.from(secret, "hex");
}

export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plain, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${PREFIX}:${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(stored: string): string {
  const parts = stored.split(":");
  if (parts.length !== 4 || parts[0] !== PREFIX) {
    throw new Error("The saved key is not in a format this app can read");
  }

  const [, ivHex, tagHex, dataHex] = parts;
  const decipher = createDecipheriv(
    "aes-256-gcm",
    getKey(),
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
}
