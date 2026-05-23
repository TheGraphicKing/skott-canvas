/**
 * Polls Composio for the live status of a pending connection.
 * Returns "connected" once the user finishes OAuth, then mirrors the state
 * into Mongo so the UI can flip from "Connecting…" to "Connected".
 */

import { NextRequest } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COMPOSIO_BASE = "https://backend.composio.dev";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return new Response(JSON.stringify({ error: "id is required" }), { status: 400 });

    const apiKey = process.env.COMPOSIO_API_KEY;
    if (!apiKey) return new Response(JSON.stringify({ error: "COMPOSIO_API_KEY missing" }), { status: 500 });

    const db = await connectDB();
    const doc = await db.collection(COLLECTIONS.integrations).findOne({ id }, { projection: { _id: 0 } });
    const connectedAccountId = doc?.composio?.connectedAccountId;
    if (!connectedAccountId) {
      return new Response(JSON.stringify({ status: doc?.status ?? "disconnected" }), { status: 200 });
    }

    const res = await fetch(`${COMPOSIO_BASE}/api/v3/connected_accounts/${connectedAccountId}`, {
      headers: { "x-api-key": apiKey },
    });
    if (!res.ok) {
      return new Response(JSON.stringify({ status: doc?.status ?? "pending", error: `Composio ${res.status}` }), { status: 200 });
    }
    const body = (await res.json()) as { status?: string };
    const composioStatus = (body.status ?? "").toUpperCase();
    // Composio statuses: INITIATED / ACTIVE / FAILED / EXPIRED
    let next = doc?.status ?? "pending";
    if (composioStatus === "ACTIVE") next = "connected";
    else if (composioStatus === "FAILED" || composioStatus === "EXPIRED") next = "disconnected";
    else next = "pending";

    if (next !== doc?.status) {
      await db.collection(COLLECTIONS.integrations).updateOne(
        { id },
        { $set: { status: next, lastSyncedAt: next === "connected" ? new Date().toISOString() : doc?.lastSyncedAt, updatedAt: new Date().toISOString() } },
      );
    }

    return new Response(JSON.stringify({ status: next, composioStatus }), { status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Failed" }), { status: 500 });
  }
}
