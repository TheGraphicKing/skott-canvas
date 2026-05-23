import { NextRequest } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const siteUrl = url.searchParams.get("siteUrl");

    const db = await connectDB();
    const col = db.collection(COLLECTIONS.aeoScans);

    if (siteUrl) {
      const doc = await col.findOne({ siteUrl }, { projection: { _id: 0 } });
      return new Response(JSON.stringify({ report: doc }), {
        status: 200, headers: { "Content-Type": "application/json" },
      });
    }

    // Otherwise return the most recent N scans (latest first)
    const docs = await col
      .find({}, { projection: { _id: 0 } })
      .sort({ updatedAt: -1 })
      .limit(20)
      .toArray();

    return new Response(JSON.stringify({ scans: docs }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Failed to load scans" }), { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const siteUrl = url.searchParams.get("siteUrl");
    if (!siteUrl) {
      return new Response(JSON.stringify({ error: "siteUrl is required" }), { status: 400 });
    }
    const db = await connectDB();
    await db.collection(COLLECTIONS.aeoScans).deleteOne({ siteUrl });
    return new Response(JSON.stringify({ ok: true }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Failed to delete" }), { status: 500 });
  }
}
