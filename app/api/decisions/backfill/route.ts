export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";
import type { Decision, DecisionKind } from "@/lib/decisions-types";

interface SourceConfig {
  collection: string;
  kind: DecisionKind;
  studio: string; // human label prefix
  titleFrom: (doc: Record<string, unknown>) => string;
  summaryFrom: (doc: Record<string, unknown>) => string;
  payloadFrom: (doc: Record<string, unknown>) => unknown;
}

const SOURCES: SourceConfig[] = [
  {
    collection: "social_studios", kind: "social-studio", studio: "Social Studio",
    titleFrom: (d) => `Social Studio: ${(d.name as string) ?? "Untitled"}`,
    summaryFrom: (d) => {
      const platforms = (d.platforms as string[]) ?? [];
      return platforms.length ? `${platforms.length} platforms · ${platforms.join(", ")}` : "social content";
    },
    payloadFrom: (d) => d.results ?? null,
  },
  {
    collection: "content_studios", kind: "content-studio", studio: "Content Studio",
    titleFrom: (d) => `Content Studio: ${(d.name as string) ?? "Untitled"}`,
    summaryFrom: (d) => (d.contentType as string) ?? "content piece",
    payloadFrom: (d) => d.result ?? null,
  },
  {
    collection: "creative_studios", kind: "creative-studio", studio: "Creative Studio",
    titleFrom: (d) => `Creative Studio: ${(d.name as string) ?? "Untitled"}`,
    summaryFrom: (d) => {
      const assets = (d.assetTypes as string[]) ?? [];
      return assets.length ? `${assets.length} assets` : "creatives";
    },
    payloadFrom: (d) => d.results ?? null,
  },
  {
    collection: "email_studios", kind: "email-studio", studio: "Email Studio",
    titleFrom: (d) => `Email Studio: ${(d.name as string) ?? "Untitled"}`,
    summaryFrom: (d) => {
      const types = (d.emailTypes as string[]) ?? (d.emailType ? [d.emailType as string] : []);
      return types.length ? types.join(", ") : "email content";
    },
    payloadFrom: (d) => d.results ?? d.result ?? null,
  },
  {
    collection: COLLECTIONS.campaigns, kind: "campaign", studio: "Campaign",
    titleFrom: (d) => {
      const brief = d.brief as Record<string, unknown> | undefined;
      return `Campaign: ${(brief?.name as string) ?? (d.name as string) ?? "Untitled"}`;
    },
    summaryFrom: (d) => {
      const brief = d.brief as Record<string, unknown> | undefined;
      return (brief?.objective as string) ?? (d.status as string) ?? "campaign";
    },
    payloadFrom: (d) => ({ brief: d.brief, generatedContent: d.generatedContent }),
  },
  {
    collection: COLLECTIONS.eventWorkflows, kind: "event", studio: "Event",
    titleFrom: (d) => `Event: ${(d.name as string) ?? "Untitled"}`,
    summaryFrom: (d) => `${(d.type as string) ?? "Event"} · ${(d.date as string) ?? "TBD"}`,
    payloadFrom: (d) => ({ aiPlan: d.aiPlan, status: d.status }),
  },
  {
    collection: COLLECTIONS.nurtureWorkflows, kind: "lead-ops", studio: "Lead Ops",
    titleFrom: (d) => {
      const seg = d.segment as Record<string, unknown> | undefined;
      return `Lead Ops: ${(seg?.name as string) ?? "Workflow"}`;
    },
    summaryFrom: (d) => {
      const seg = d.segment as Record<string, unknown> | undefined;
      return `${(seg?.matchingCount as number) ?? 0} leads · ${(d.status as string) ?? "draft"}`;
    },
    payloadFrom: (d) => ({ segment: d.segment, steps: d.completedSteps }),
  },
];

export async function POST() {
  try {
    const db = await connectDB();
    const decisions = db.collection<Decision>(COLLECTIONS.decisions);

    // Get already-imported source IDs to avoid duplicates
    const existing = await decisions.find({ refId: { $exists: true } }, { projection: { refCollection: 1, refId: 1 } }).toArray();
    const existingKey = new Set(existing.map((d) => `${d.refCollection}:${d.refId}`));

    const counts: Record<string, number> = {};
    const toInsert: Decision[] = [];
    const now = new Date().toISOString();

    for (const src of SOURCES) {
      try {
        const docs = await db.collection(src.collection).find({}).limit(200).toArray();
        let created = 0;
        for (const doc of docs) {
          const refId = (doc.id as string) ?? String(doc._id);
          if (!refId) continue;
          if (existingKey.has(`${src.collection}:${refId}`)) continue;

          const plain = { ...doc } as Record<string, unknown>;
          delete (plain as { _id?: unknown })._id;

          const decision: Decision = {
            id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            kind: src.kind,
            title: src.titleFrom(plain),
            summary: src.summaryFrom(plain),
            createdBy: (plain.createdBy as string) ?? "sriram@lyzr.ai",
            createdAt: (plain.createdAt as string) ?? now,
            payload: src.payloadFrom(plain),
            refCollection: src.collection,
            refId,
            status: "pending",
          };
          toInsert.push(decision);
          created++;
        }
        counts[src.studio] = created;
      } catch (e) {
        counts[src.studio] = 0;
        console.error(`[backfill] ${src.collection} skipped:`, e instanceof Error ? e.message : e);
      }
    }

    if (toInsert.length > 0) {
      await decisions.insertMany(toInsert);
    }

    return NextResponse.json({ ok: true, total: toInsert.length, counts });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Backfill failed" }, { status: 500 });
  }
}
