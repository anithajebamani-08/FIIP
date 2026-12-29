import { NextResponse, type NextRequest } from "next/server";

// One shared staff password for the whole app.
// The browser shows its own login box (HTTP Basic), so there is no login page.
// Every page and every API route is checked here, before it runs.

const USER = "staff";
const REALM = "Support Desk";

function denied(): NextResponse {
  // The browser reads this header and opens its login popup.
  return new NextResponse("Staff only", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
      "Cache-Control": "no-store",
    },
  });
}

// Compares two passwords without revealing how much of them matched.
async function samePassword(given: string, wanted: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(given)),
    crypto.subtle.digest("SHA-256", encoder.encode(wanted)),
  ]);
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
  return diff === 0;
}

export default async function proxy(request: NextRequest) {
  const wanted = process.env.STAFF_PASSWORD;

  // No password in the environment -> nobody gets in.
  if (!wanted) {
    return new NextResponse("Staff only", { status: 503 });
  }

  const header = request.headers.get("authorization") ?? "";
  if (!header.toLowerCase().startsWith("basic ")) return denied();

  let decoded = "";
  try {
    decoded = atob(header.slice(6).trim());
  } catch {
    return denied(); // Broken base64 is treated as a wrong password.
  }

  const at = decoded.indexOf(":");
  const givenUser = at === -1 ? decoded : decoded.slice(0, at);
  const givenPassword = at === -1 ? "" : decoded.slice(at + 1);

  if (givenUser !== USER) return denied();
  if (!(await samePassword(givenPassword, wanted))) return denied();

  return NextResponse.next();
}

export const config = {
  // Pages and API routes. Only the build's own static files are skipped,
  // so CSS and JavaScript always load.
  matcher: "/((?!_next/|favicon.ico).*)",
};
