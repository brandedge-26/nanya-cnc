// Node-only (uses the Resend SDK) — import this from API routes, never from
// middleware.ts or anything that might run in the Edge runtime.

import { Resend } from "resend";
import { listAdminEmails } from "./admins";

let resend: Resend | null = null;

function getResend(): Resend {
  if (resend) return resend;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing RESEND_API_KEY environment variable. Add it to .env.local (see .env.example) to enable email notifications."
    );
  }

  resend = new Resend(apiKey);
  return resend;
}

async function getAdminRecipients(): Promise<string[]> {
  const configured = process.env.ADMIN_NOTIFY_EMAIL;
  if (configured) {
    return configured
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);
  }

  // Fall back to every admin account on file so a fresh install works
  // without extra configuration.
  return listAdminEmails();
}

// Logs and swallows errors rather than throwing — a misconfigured mail
// provider should never break the access-request or approval flow.
async function sendMailSafely(options: {
  to: string[];
  subject: string;
  text: string;
}): Promise<void> {
  if (options.to.length === 0) {
    console.warn(`[mailer] No recipients for "${options.subject}" — email not sent.`);
    return;
  }

  try {
    const from = process.env.EMAIL_FROM;
    if (!from) {
      throw new Error(
        "Missing EMAIL_FROM environment variable. Add it to .env.local (see .env.example)."
      );
    }
    const { error } = await getResend().emails.send({
      from,
      to: options.to,
      subject: options.subject,
      text: options.text,
    });
    if (error) throw error;
  } catch (err) {
    console.error(`[mailer] Failed to send "${options.subject}":`, err);
  }
}

export async function sendAccessRequestCreatedEmail(input: {
  email: string;
  countryCode: string;
  countryName: string;
  accessPanelUrl: string;
}): Promise<void> {
  const to = await getAdminRecipients();
  await sendMailSafely({
    to,
    subject: "New Quotation Studio access request",
    text: [
      "A new access request was submitted for the Quotation Studio.",
      "",
      `Email: ${input.email}`,
      `Country: ${input.countryName} (${input.countryCode})`,
      "",
      `Review it here: ${input.accessPanelUrl}`,
    ].join("\n"),
  });
}

export async function sendAccessRequestDecisionEmail(input: {
  email: string;
  status: "approved" | "rejected";
  studioUrl: string;
}): Promise<void> {
  const subject =
    input.status === "approved"
      ? "Your Quotation Studio access has been approved"
      : "Your Quotation Studio access request";

  const text =
    input.status === "approved"
      ? [
          "Good news — your access to the NANYA CNC Quotation Studio has been approved.",
          "",
          `Continue here: ${input.studioUrl}`,
        ].join("\n")
      : [
          "Your request for access to the NANYA CNC Quotation Studio was not approved.",
          "",
          "If you believe this is a mistake, please contact us and we'll take another look.",
        ].join("\n");

  await sendMailSafely({ to: [input.email], subject, text });
}
