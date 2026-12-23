import { getProjectBySlug } from "@/lib/portfolio";
import { apiError, handleError, json } from "@/lib/http";

export const dynamic = "force-dynamic";

/** GET /api/projects/:slug — full project detail, 404 if unknown. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    if (!/^[a-z0-9-]{1,100}$/.test(slug)) return apiError(400, "Invalid project slug.");
    const project = await getProjectBySlug(slug);
    if (!project) return apiError(404, `Project "${slug}" not found.`);
    return json({ project });
  } catch (err) {
    return handleError(err);
  }
}
