export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";
import type {
  Decision,
  DecisionKind,
  DecisionStatus,
} from "@/lib/decisions-types";

const ACTOR_EMAIL = "sriram@lyzr.ai";

const VALID_KINDS: DecisionKind[] = [
  "social-studio",
  "content-studio",
  "creative-studio",
  "email-studio",
  "campaign",
  "event",
  "lead-ops",
  "website-ops",
];

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const filter: Record<string, unknown> = {};
    if (status === "pending" || status === "approved" || status === "rejected") {
      filter.status = status;
    }
    const db = await connectDB();
    const decisions = await db
      .collection<Decision>(COLLECTIONS.decisions)
      .find(filter, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();
    return NextResponse.json({ decisions });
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
    const {
      kind,
      title,
      summary,
      payload,
      refCollection,
      refId,
      createdBy,
    } = body ?? {};
    if (!kind || !VALID_KINDS.includes(kind)) {
      return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
    }
    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json({ error: "title required" }, { status: 400 });
    }
    const rand = Math.random().toString(36).slice(2, 8);
    const doc: Decision = {
      id: `dec-${Date.now()}-${rand}`,
      kind: kind as DecisionKind,
      title: title.trim(),
      summary: typeof summary === "string" ? summary : undefined,
      createdBy:
        typeof createdBy === "string" && createdBy.trim()
          ? createdBy.trim()
          : ACTOR_EMAIL,
      createdAt: new Date().toISOString(),
      payload: payload ?? null,
      refCollection: typeof refCollection === "string" ? refCollection : undefined,
      refId: typeof refId === "string" ? refId : undefined,
      status: "pending",
    };
    const db = await connectDB();
    await db.collection<Decision>(COLLECTIONS.decisions).insertOne(doc);
    return NextResponse.json({ decision: doc });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Create failed" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status, rejectionReason } = body ?? {};
    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "id required" }, { status: 400 });
    }
    if (status !== "approved" && status !== "rejected") {
      return NextResponse.json(
        { error: "status must be approved or rejected" },
        { status: 400 },
      );
    }
    if (
      status === "rejected" &&
      (typeof rejectionReason !== "string" || rejectionReason.trim().length < 2)
    ) {
      return NextResponse.json(
        { error: "rejectionReason required (min 2 chars)" },
        { status: 400 },
      );
    }
    const db = await connectDB();
    const reviewedAt = new Date().toISOString();
    const update: Record<string, unknown> = {
      status: status as DecisionStatus,
      reviewedAt,
      reviewedBy: ACTOR_EMAIL,
    };
    if (status === "rejected") {
      update.rejectionReason = (rejectionReason as string).trim();
    } else {
      update.rejectionReason = undefined;
    }
    const result = await db
      .collection<Decision>(COLLECTIONS.decisions)
      .findOneAndUpdate(
        { id },
        { $set: update },
        { returnDocument: "after", projection: { _id: 0 } },
      );
    const decision = (result && "value" in result ? result.value : result) as
      | Decision
      | null;
    if (!decision) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    // Propagate approval status onto the source record so saved-library cards can show it.
    if (decision.refCollection && decision.refId) {
      const sourceUpdate: Record<string, unknown> = {
        approvalStatus: decision.status,
        approvalReviewedAt: reviewedAt,
      };
      if (decision.status === "rejected") {
        sourceUpdate.approvalRejectionReason = decision.rejectionReason;
      } else {
        sourceUpdate.approvalRejectionReason = null;
      }
      try {
        await db
          .collection(decision.refCollection)
          .updateOne({ id: decision.refId }, { $set: sourceUpdate });
      } catch {
        // best-effort
      }
    }
    return NextResponse.json({ decision });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Update failed" },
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
    await db.collection<Decision>(COLLECTIONS.decisions).deleteOne({ id });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 },
    );
  }
}
