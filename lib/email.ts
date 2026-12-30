import nodemailer from "nodemailer";
import type { Ticket } from "@/lib/tickets";

// Email is only ever sent from the server, and only from this file.
// The credentials come from .env.local and are never printed: the app
// password is masked out of every logged reason.

type MailSettings = {
  user: string;
  password: string;
  notify: string;
};

function getSettings(): MailSettings {
  const user = process.env.GMAIL_USER;
  const password = process.env.GMAIL_APP_PASSWORD;
  const notify = process.env.NOTIFY_EMAIL;

  if (!user || !password || !notify) {
    throw new Error(
      "GMAIL_USER, GMAIL_APP_PASSWORD or NOTIFY_EMAIL is missing from .env.local"
    );
  }

  return { user, password, notify };
}

// Writes the reason to the terminal. The password can never appear in it.
function logFailure(what: string, error: unknown, password = ""): void {
  let reason = error instanceof Error ? error.message : String(error);
  if (password !== "") reason = reason.split(password).join("[hidden]");
  console.error(`[support-desk] ${what} failed: ${reason}`);
}

// Never throws: a failed email must not lose the ticket or the reply that
// has already been saved. Returns true only when the mail really went out,
// so the page can tell the staff when it did not.
async function sendMail(subject: string, text: string): Promise<boolean> {
  let settings: MailSettings;

  try {
    settings = getSettings();
  } catch (error) {
    logFailure("email", error);
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: settings.user, pass: settings.password },
    });

    await transporter.sendMail({
      from: settings.user,
      to: settings.notify,
      subject,
      text,
    });
    return true;
  } catch (error) {
    logFailure(`email "${subject}"`, error, settings.password);
    return false;
  }
}

// Sent after the ticket has been saved.
export async function sendTicketRaisedEmail(ticket: Ticket): Promise<boolean> {
  const text =
    `Title: ${ticket.title}\n` +
    `Priority: ${ticket.priority}\n` +
    `\nDescription:\n${ticket.description}`;

  return sendMail(`Ticket ${ticket.id} raised`, text);
}

// Sent after the reply has been saved.
export async function sendTicketAnsweredEmail(
  ticketId: number,
  reply: string
): Promise<boolean> {
  return sendMail(`Ticket ${ticketId} answered`, reply);
}
