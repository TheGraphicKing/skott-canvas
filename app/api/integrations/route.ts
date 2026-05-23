import { NextRequest } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await connectDB();
    const docs = await db
      .collection(COLLECTIONS.integrations)
      .find({}, { projection: { _id: 0 } })
      .toArray();
    return new Response(JSON.stringify({ integrations: docs }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Failed" }), { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { id, status, provider, meta } = await req.json();
    if (!id || !status) {
      return new Response(JSON.stringify({ error: "id and status are required" }), { status: 400 });
    }
    const db = await connectDB();
    const now = new Date().toISOString();
    await db.collection(COLLECTIONS.integrations).updateOne(
      { id },
      {
        $set: {
          id,
          status,
          provider: provider ?? "composio",
          meta: meta ?? {},
          lastSyncedAt: status === "connected" ? now : undefined,
          updatedAt: now,
        },
        $setOnInsert: { connectedAt: status === "connected" ? now : null, createdAt: now },
      },
      { upsert: true },
    );
    const doc = await db.collection(COLLECTIONS.integrations).findOne({ id }, { projection: { _id: 0 } });
    return new Response(JSON.stringify({ integration: doc }), {
      status: 200, headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Failed" }), { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return new Response(JSON.stringify({ error: "id is required" }), { status: 400 });
    const db = await connectDB();
    await db.collection(COLLECTIONS.integrations).updateOne(
      { id },
      { $set: { status: "disconnected", disconnectedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } },
    );
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Failed" }), { status: 500 });
  }
}
