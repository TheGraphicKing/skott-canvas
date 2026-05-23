export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await connectDB();
    const workflows = await db
      .collection(COLLECTIONS.websiteOpsWorkflows)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    // Strip Mongo _id for client
    const cleaned = workflows.map((w) => {
      const { _id, ...rest } = w as Record<string, unknown> & { _id?: unknown };
      void _id;
      return rest;
    });
    return NextResponse.json(cleaned);
  } catch (err) {
    console.error("GET /api/website-ops-workflows error:", err);
    return NextResponse.json({ error: "Failed to fetch workflows" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const db = await connectDB();
    const body = await req.json();
    const now = new Date().toISOString();
    const doc = { ...body, createdAt: body.createdAt ?? now, updatedAt: now };
    await db.collection(COLLECTIONS.websiteOpsWorkflows).insertOne(doc);
    return NextResponse.json(doc, { status: 201 });
  } catch (err) {
    console.error("POST /api/website-ops-workflows error:", err);
    return NextResponse.json({ error: "Failed to create workflow" }, { status: 500 });
  }
}
