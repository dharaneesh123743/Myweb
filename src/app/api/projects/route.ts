import type { NextRequest } from "next/server";
import { getProjects, toSummary } from "@/lib/portfolio";
import { handleError, json } from "@/lib/http";

export const dynamic = "force-dynamic";

/** GET /api/projects[?tag=Agents] — project list (without long descriptions). */
export async function GET(req: NextRequest) {
  try {
    const tag = req.nextUrl.searchParams.get("tag") ?? undefined;
    const projects = (await getProjects({ tag })).map(toSummary);
    return json({ count: projects.length, projects });
  } catch (err) {
    return handleError(err);
  }
}
