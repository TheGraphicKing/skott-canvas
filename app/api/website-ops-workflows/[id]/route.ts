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
      .collection(COLLECTIONS.websiteOpsWorkflows)
      .updateOne({ id }, { $set: { ...update, updatedAt: new Date().toISOString() } }, { upsert: true });
    return NextResponse.json({ matched: result.matchedCount, modified: result.modifiedCount });
  } catch (err) {
    console.error("PUT /api/website-ops-workflows/[id] error:", err);
    return NextResponse.json({ error: "Failed to update workflow" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await connectDB();
    const result = await db.collection(COLLECTIONS.websiteOpsWorkflows).deleteOne({ id });
    return NextResponse.json({ deleted: result.deletedCount });
  } catch (err) {
    console.error("DELETE /api/website-ops-workflows/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete workflow" }, { status: 500 });
  }
}
