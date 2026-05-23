export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await connectDB();
    const wf = await db.collection(COLLECTIONS.nurtureWorkflows).findOne({ id });
    if (!wf) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(wf);
  } catch (err) {
    console.error("GET /api/nurture-workflows/[id] error:", err);
    return NextResponse.json({ error: "Failed to fetch nurture workflow" }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await connectDB();
    const body = await req.json();
    const { _id, ...update } = body;
    void _id;
    const result = await db
      .collection(COLLECTIONS.nurtureWorkflows)
      .updateOne({ id }, { $set: { ...update, updatedAt: new Date().toISOString() } }, { upsert: true });
    return NextResponse.json({ matched: result.matchedCount, modified: result.modifiedCount });
  } catch (err) {
    console.error("PUT /api/nurture-workflows/[id] error:", err);
    return NextResponse.json({ error: "Failed to update nurture workflow" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await connectDB();
    await db.collection(COLLECTIONS.nurtureWorkflows).deleteOne({ id });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/nurture-workflows/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete nurture workflow" }, { status: 500 });
  }
}
