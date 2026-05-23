export const dynamic = "force-dynamic";
import { loadAllPages } from "@/lib/wiki-loader";

export async function GET() {
  try {
    const pages = loadAllPages();
    const slugSet = new Set(pages.map((p) => p.slug));

    const nodes = pages.map((p) => ({
      id: p.slug,
      title: p.title,
      type: p.type,
      category: p.category,
      inbound: p.inboundLinks,
      size: 8 + Math.min(p.inboundLinks * 3, 20),
    }));

    const edges: { source: string; target: string }[] = [];
    for (const page of pages) {
      for (const target of page.outboundLinks) {
        if (slugSet.has(target)) {
          edges.push({ source: page.slug, target });
        }
      }
    }

    return Response.json({ nodes, edges });
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Internal error" },
      { status: 500 }
    );
  }
}
