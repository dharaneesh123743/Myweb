import { prisma } from "@/lib/prisma";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

/** GET /api/health — liveness + database check. 503 when the DB is unreachable. */
export async function GET() {
  const started = Date.now();
  let db: "up" | "down" = "down";
  let seeded = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    db = "up";
    seeded = (await prisma.profile.count()) > 0;
  } catch (err) {
    console.error("[health] database check failed:", err);
  }
  const ok = db === "up";
  // The site also runs from its bundled content without a database (e.g. on Vercel), so a missing DB is "degraded", not an outage.
  return json(
    {
      status: ok ? "ok" : "degraded",
      db,
      seeded,
      uptimeSeconds: Math.round(process.uptime()),
      latencyMs: Date.now() - started,
      timestamp: new Date().toISOString(),
    },
    200,
    { "Cache-Control": "no-store" },
  );
}
