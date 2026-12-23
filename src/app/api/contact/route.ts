import { prisma } from "@/lib/prisma";
import { contactSchema, fieldErrors } from "@/lib/validation";
import { notifyNewInquiry } from "@/lib/notify";
import { apiError, clientIp, handleError, json, rateLimit } from "@/lib/http";

export const dynamic = "force-dynamic";

/**
 * POST /api/contact — validate and store an inquiry.
 *   201 created · 400 bad JSON or validation errors (with per-field messages in `error.fields`)
 *   415 wrong content type · 429 rate limited · 500 server error
 */
export async function POST(req: Request) {
  try {
    if (!req.headers.get("content-type")?.includes("application/json")) {
      return apiError(415, "Content-Type must be application/json.");
    }

    const ip = clientIp(req);
    const limit = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
    if (!limit.ok) {
      return apiError(429, `Too many messages. Try again in ${limit.retryAfter}s.`, {
        retryAfter: limit.retryAfter,
      });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError(400, "Request body must be valid JSON.");
    }

    // Honeypot: bots fill the hidden field. Pretend success, store nothing.
    if (body && typeof body === "object" && String((body as Record<string, unknown>).contact_hp ?? "").length > 0) {
      return json({ ok: true, id: "ignored", message: "Thanks — your message is in." }, 201);
    }

    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(400, "Please fix the highlighted fields.", { fields: fieldErrors(parsed.error) });
    }

    const { name, email, company, budget, message } = parsed.data;
    // Saving to the database is best-effort: hosts without a writable database (e.g. Vercel) still send the email.
    let stored = true;
    let inquiry: { id: string; name: string; email: string; company: string | null; budget: string | null; message: string; createdAt: Date };
    try {
      inquiry = await prisma.inquiry.create({
        data: {
          name,
          email,
          company: company || null,
          budget: budget || null,
          message,
          ip,
          userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
        },
      });
    } catch (dbErr) {
      stored = false;
      console.error("[contact] Could not save the inquiry to the database (continuing with email only):", dbErr);
      inquiry = { id: "unsaved", name, email, company: company || null, budget: budget || null, message, createdAt: new Date() };
    }

    const notified = await notifyNewInquiry(inquiry);
    if (!notified) {
      // Never report plain success when nobody was notified.
      console.error(`[contact] Inquiry ${inquiry.id} ${stored ? "saved" : "NOT saved"} and the email notification failed (see errors above).`);
      return apiError(
        500,
        stored
          ? "Your message was saved, but the email notification failed. Please also email me directly."
          : "Your message could not be sent. Please email me directly.",
        { saved: stored, id: inquiry.id },
      );
    }
    if (stored) await prisma.inquiry.update({ where: { id: inquiry.id }, data: { notified: true } });

    return json(
      { ok: true, id: inquiry.id, notified, message: "Thanks — your message is in. I'll reply within 1–2 business days." },
      201,
    );
  } catch (err) {
    return handleError(err);
  }
}

/** GET /api/contact — list stored inquiries. Requires `Authorization: Bearer $ADMIN_TOKEN`. */
export async function GET(req: Request) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return apiError(404, "Not found.");
  if (req.headers.get("authorization") !== `Bearer ${token}`) return apiError(401, "Unauthorized.");
  try {
    const inquiries = await prisma.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    return json({ count: inquiries.length, inquiries });
  } catch (err) {
    return handleError(err);
  }
}
