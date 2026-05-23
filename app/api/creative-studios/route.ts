export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await connectDB();
    const studios = await db
      .collection(COLLECTIONS.creativeStudios)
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
    const { name, assetTypes, brief, brand, tone, results } = body ?? {};
    if (
      !name?.trim() ||
      !results ||
      typeof results !== "object" ||
      Array.isArray(results) ||
      Object.keys(results).length === 0
    ) {
      return NextResponse.json(
        { error: "name and non-empty results required" },
        { status: 400 },
      );
    }
    const typesArr: string[] = Array.isArray(assetTypes)
      ? (assetTypes as unknown[]).filter((t): t is string => typeof t === "string")
      : Object.keys(results);
    const db = await connectDB();
    const doc = {
      id: `creative-studio-${Date.now()}`,
      name: name.trim(),
      assetTypes: typesArr,
      brief: brief ?? "",
      brand: brand ?? "",
      tone: tone ?? "Professional",
      results,
      createdAt: new Date().toISOString(),
    };
    await db.collection(COLLECTIONS.creativeStudios).insertOne(doc);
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
    await db.collection(COLLECTIONS.creativeStudios).deleteOne({ id });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 },
    );
  }
}
