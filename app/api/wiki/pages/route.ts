export const dynamic = "force-dynamic";
import { loadAllPages } from "@/lib/wiki-loader";

export async function GET() {
  try {
    const pages = loadAllPages();
    return Response.json({
      pages: pages.map((p) => ({
        slug: p.slug,
        title: p.title,
        type: p.type,
        category: p.category,
        updated: p.updated,
        sources: p.sources,
        tags: p.tags,
        inboundLinks: p.inboundLinks,
        outboundLinks: p.outboundLinks.length,
      })),
      stats: {
        total: pages.length,
        entities: pages.filter((p) => p.type === "entity").length,
        concepts: pages.filter((p) => p.type === "concept").length,
        synthesis: pages.filter((p) => p.type === "synthesis").length,
        totalLinks: pages.reduce((sum, p) => sum + p.outboundLinks.length, 0),
      },
    });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Internal error" },
      { status: 500 }
    );
  }
}
