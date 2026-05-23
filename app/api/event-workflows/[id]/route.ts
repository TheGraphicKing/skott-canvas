export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await connectDB();
    const body = await req.json();
    const { _id, ...update } = body;
    void _id;
    const result = await db
      .collection(COLLECTIONS.eventWorkflows)
      .updateOne({ id }, { $set: { ...update, updatedAt: new Date().toISOString() } }, { upsert: true });
    return NextResponse.json({ matched: result.matchedCount, modified: result.modifiedCount });
  } catch (err) {
    console.error("PUT /api/event-workflows/[id] error:", err);
    return NextResponse.json({ error: "Failed to update event workflow" }, { status: 500 });
  }
}
