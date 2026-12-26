import nodemailer from "nodemailer";

export const runtime = "nodejs";

const recent = new Map<string, number>();
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const read = (key: string) => (typeof body?.[key] === "string" ? body[key].trim() : "");
  const [name, email, message] = [read("name"), read("email"), read("message")];

  if (read("company")) return Response.json({ ok: true }); // hidden field: only bots fill it
  if (!name || name.length > 80) return fail("Please enter your name.", 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) return fail("Please enter a valid email.", 400);
  if (message.length < 10 || message.length > 3000) return fail("Message must be 10 to 3000 characters.", 400);

  const { GMAIL_USER, GMAIL_APP_PASSWORD, CONTACT_TO } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return fail("The form isn’t set up yet.", 503);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (Date.now() - (recent.get(ip) ?? 0) < 30_000) return fail("Please wait a moment before sending again.", 429);
  recent.set(ip, Date.now());

  try {
    const transport = nodemailer.createTransport({ service: "gmail", auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } });
    await transport.sendMail({
      from: { name: "Portfolio", address: GMAIL_USER },
      to: CONTACT_TO || GMAIL_USER,
      replyTo: { name, address: email },
      subject: `Project enquiry from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Contact mail failed:", error instanceof Error ? error.message : error);
    recent.delete(ip);
    return fail("The message couldn’t be sent.", 502);
  }
}
