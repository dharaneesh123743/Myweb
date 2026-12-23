import "server-only";

type InquiryPayload = {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  budget?: string | null;
  message: string;
  createdAt: Date;
};

/**
 * Sends optional notifications for a new inquiry.
 * - CONTACT_WEBHOOK_URL → POST JSON (works with Slack, Discord, Zapier, n8n…)
 * - GMAIL_USER + GMAIL_APP_PASSWORD → Gmail email via nodemailer (sent to CONTACT_TO_EMAIL, default GMAIL_USER)
 * - or SMTP_HOST (+ SMTP_USER/PASS, CONTACT_TO_EMAIL) → generic SMTP via nodemailer
 * Never throws: the inquiry is already stored, notification is best-effort.
 * Returns true if at least one channel succeeded.
 */
export async function notifyNewInquiry(inquiry: InquiryPayload): Promise<boolean> {
  const text =
    `New portfolio inquiry from ${inquiry.name} <${inquiry.email}>` +
    (inquiry.company ? ` (${inquiry.company})` : "") +
    (inquiry.budget ? `\nBudget: ${inquiry.budget}` : "") +
    `\n\n${inquiry.message}`;

  const results = await Promise.allSettled([sendWebhook(text, inquiry), sendEmail(text, inquiry)]);
  let ok = false;
  for (const r of results) {
    if (r.status === "fulfilled" && r.value) ok = true;
    if (r.status === "rejected") console.error("[contact] notification failed:", r.reason);
  }
  return ok;
}

async function sendWebhook(text: string, inquiry: InquiryPayload): Promise<boolean> {
  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) return false;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // `text` for Slack, `content` for Discord, `inquiry` for everything else.
    body: JSON.stringify({ text, content: text.slice(0, 1900), inquiry }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
  return true;
}

async function sendEmail(text: string, inquiry: InquiryPayload): Promise<boolean> {
  const nodemailer = await import("nodemailer");
  const body =
    `Name:    ${inquiry.name}\n` +
    `Email:   ${inquiry.email}\n` +
    `Company: ${inquiry.company || "-"}\n` +
    `Budget:  ${inquiry.budget || "-"}\n\n` +
    `Message:\n${inquiry.message}\n`;

  // Gmail (GMAIL_USER + GMAIL_APP_PASSWORD from .env.local — never hardcoded).
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, ""); // Google shows it as 4 groups of 4
  if (gmailUser && gmailPass) {
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: gmailUser, pass: gmailPass },
    });
    try {
      await transport.sendMail({
        from: `Portfolio <${gmailUser}>`,
        to: process.env.CONTACT_TO_EMAIL?.trim() || gmailUser,
        replyTo: inquiry.email,
        subject: `New inquiry — ${inquiry.name}`,
        text: body,
      });
    } catch (err) {
      const e = err as { code?: string; responseCode?: number; response?: string; message?: string };
      console.error(
        `[contact] Gmail SMTP failed: code=${e.code ?? "-"} responseCode=${e.responseCode ?? "-"} ` +
          `response=${e.response ?? "-"} message=${e.message ?? err}`,
      );
      if (e.responseCode === 534 || e.responseCode === 535 || e.code === "EAUTH") {
        console.error(
          "[contact] Gmail rejected the login. GMAIL_APP_PASSWORD must be a 16-character Google App Password " +
            "(https://myaccount.google.com/apppasswords, 2-Step Verification required), not your normal Gmail password.",
        );
      }
      throw err;
    }
    return true;
  }
  if (!process.env.SMTP_HOST) {
    console.error("[contact] Email not sent: GMAIL_USER / GMAIL_APP_PASSWORD are not set in .env.local.");
  }

  // Fallback: generic SMTP settings (SMTP_HOST …)
  const host = process.env.SMTP_HOST;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!host || !to) return false;
  const transport = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await transport.sendMail({
    from: process.env.CONTACT_FROM_EMAIL || to,
    to,
    replyTo: inquiry.email,
    subject: `New inquiry — ${inquiry.name}`,
    text: body,
  });
  return true;
}
