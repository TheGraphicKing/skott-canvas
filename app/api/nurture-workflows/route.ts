export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await connectDB();
    const workflows = await db
      .collection(COLLECTIONS.nurtureWorkflows)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return NextResponse.json(workflows);
  } catch (err) {
    console.error("GET /api/nurture-workflows error:", err);
    return NextResponse.json({ error: "Failed to fetch nurture workflows" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const db = await connectDB();
    const body = await req.json();
    const now = new Date().toISOString();
    const doc = { ...body, createdAt: body.createdAt ?? now, updatedAt: now };
    const result = await db.collection(COLLECTIONS.nurtureWorkflows).insertOne(doc);
    return NextResponse.json({ _id: result.insertedId, ...doc }, { status: 201 });
  } catch (err) {
    console.error("POST /api/nurture-workflows error:", err);
    return NextResponse.json({ error: "Failed to create nurture workflow" }, { status: 500 });
  }
}
