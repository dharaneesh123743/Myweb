import { getPortfolio } from "@/lib/portfolio";
import { handleError, json } from "@/lib/http";

export const dynamic = "force-dynamic";

/** GET /api/portfolio — profile, tech stack, services and projects. */
export async function GET() {
  try {
    const data = await getPortfolio();
    return json({ ...data, meta: { generatedAt: new Date().toISOString() } });
  } catch (err) {
    return handleError(err);
  }
}
