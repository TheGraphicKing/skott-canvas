export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await connectDB();
    const campaigns = await db
      .collection(COLLECTIONS.campaigns)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return NextResponse.json(campaigns);
  } catch (err) {
    console.error("GET /api/campaigns error:", err);
    return NextResponse.json({ error: "Failed to fetch campaigns" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const db = await connectDB();
    const body = await req.json();
    const doc = { ...body, createdAt: body.createdAt ?? new Date().toISOString() };
    const result = await db.collection(COLLECTIONS.campaigns).insertOne(doc);
    return NextResponse.json({ _id: result.insertedId, ...doc }, { status: 201 });
  } catch (err) {
    console.error("POST /api/campaigns error:", err);
    return NextResponse.json({ error: "Failed to create campaign" }, { status: 500 });
  }
}
