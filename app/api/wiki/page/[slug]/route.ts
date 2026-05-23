export const dynamic = "force-dynamic";
import { findPage } from "@/lib/wiki-loader";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const result = findPage(slug);
    if (!result) {
      return Response.json({ error: "Page not found" }, { status: 404 });
    }
    return Response.json({ ...result.page, body: result.body });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Internal error" },
      { status: 500 }
    );
  }
}
