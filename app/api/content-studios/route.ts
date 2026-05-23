export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await connectDB();
    const studios = await db
      .collection(COLLECTIONS.contentStudios)
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    return NextResponse.json({ studios });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to load" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, contentType, prompt, tone, result } = body ?? {};
    if (!name?.trim() || !result) {
      return NextResponse.json(
        { error: "name and result required" },
        { status: 400 },
      );
    }
    const db = await connectDB();
    const doc = {
      id: `content-${Date.now()}`,
      name: name.trim(),
      contentType: contentType ?? "",
      prompt: prompt ?? "",
      tone: tone ?? "Professional",
      result,
      createdAt: new Date().toISOString(),
    };
    await db.collection(COLLECTIONS.contentStudios).insertOne(doc);
    return NextResponse.json({ studio: doc });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Save failed" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: "id required" }, { status: 400 });
    }
    const db = await connectDB();
    await db.collection(COLLECTIONS.contentStudios).deleteOne({ id });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 },
    );
  }
}
