/**
 * Initiates a real OAuth connection via Composio.
 *
 * Composio v3 flow:
 *  1. Look up (or use a default) `auth_config_id` for the toolkit.
 *  2. POST /api/v3/connected_accounts/initiate with the auth_config_id + user_id.
 *  3. Composio returns a redirect_url for the provider's OAuth screen.
 *  4. We pass that URL back to the client, which opens it in a new tab.
 *  5. After the user authorizes, Composio stores the connection. We persist a
 *     pointer (connected_account_id) in Mongo so we can call tools later.
 *
 * IMPORTANT: This requires that each toolkit has an auth config created in
 * the Composio dashboard. We try to auto-discover the most recent auth config
 * for the toolkit; if none exists we surface a clear error.
 */

import { NextRequest } from "next/server";
import { connectDB, COLLECTIONS } from "@/lib/mongodb";
import { findIntegration } from "@/lib/integrations-catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COMPOSIO_BASE = "https://backend.composio.dev";

// Our internal integration id → Composio toolkit slug.
const TOOLKIT_SLUG: Record<string, string> = {
  "gmail":            "gmail",
  "google-calendar": "googlecalendar",
  "slack":            "slack",
  "hubspot":          "hubspot",
  "salesforce":       "salesforce",
  "linkedin":         "linkedin",
  "notion":           "notion",
  "asana":            "asana",
  "linear":           "linear",
  "google-drive":     "googledrive",
};

async function composioFetch(path: string, init: RequestInit = {}) {
  const apiKey = process.env.COMPOSIO_API_KEY;
  if (!apiKey) throw new Error("COMPOSIO_API_KEY is not set in .env");
  const res = await fetch(`${COMPOSIO_BASE}${path}`, {
    ...init,
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  let body: unknown = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (!res.ok) {
    const msg = (body && typeof body === "object" && "message" in body && (body as Record<string, unknown>).message) ||
                (body && typeof body === "object" && "error" in body && (body as Record<string, unknown>).error) ||
                `Composio ${res.status} ${res.statusText}`;
    throw new Error(typeof msg === "string" ? msg : JSON.stringify(msg));
  }
  return body;
}

// Try to find an existing auth_config_id for the toolkit. Composio's v3 API
// exposes /api/v3/auth_configs with a `toolkit_slug` filter. We pick the most
// recent active one.
async function discoverAuthConfig(toolkitSlug: string): Promise<string | null> {
  try {
    const res = await composioFetch(`/api/v3/auth_configs?toolkit_slug=${encodeURIComponent(toolkitSlug)}`);
    const items = (res as { items?: Array<{ id: string; is_disabled?: boolean }> })?.items ?? [];
    const active = items.find(i => !i.is_disabled) ?? items[0];
    return active?.id ?? null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { id, userId } = await req.json();
    if (!id) {
      return new Response(JSON.stringify({ error: "Integration id is required" }), { status: 400 });
    }
    const def = findIntegration(id);
    if (!def) {
      return new Response(JSON.stringify({ error: `Unknown integration: ${id}` }), { status: 400 });
    }
    if (def.provider !== "composio") {
      return new Response(JSON.stringify({ error: "Direct integrations are not handled by this endpoint." }), { status: 400 });
    }
    const toolkitSlug = TOOLKIT_SLUG[id];
    if (!toolkitSlug) {
      return new Response(JSON.stringify({ error: `No Composio toolkit mapped for ${id}` }), { status: 400 });
    }

    const effectiveUser = userId ?? "lyzr-default";

    // Step 1: find an auth_config for this toolkit (must be pre-created in the
    // Composio dashboard with provider OAuth credentials).
    const authConfigId = await discoverAuthConfig(toolkitSlug);
    if (!authConfigId) {
      return new Response(JSON.stringify({
        error: `No Composio auth config found for "${toolkitSlug}". Open https://app.composio.dev → Auth Configs → New, pick ${def.name}, paste OAuth credentials, then retry.`,
      }), { status: 400 });
    }

    // Step 2: initiate the connection via Composio's managed-OAuth link flow.
    // (The previous endpoint /connected_accounts no longer supports managed
    // OAuth — Composio now requires /connected_accounts/link.)
    const initRes = (await composioFetch(`/api/v3/connected_accounts/link`, {
      method: "POST",
      body: JSON.stringify({
        auth_config_id: authConfigId,
        user_id: effectiveUser,
      }),
    })) as {
      id?: string;
      connected_account_id?: string;
      redirect_url?: string;
      redirect_uri?: string;
      connection_data?: { redirect_url?: string };
      status?: string;
    };

    const redirectUrl =
      initRes.redirect_url ??
      initRes.redirect_uri ??
      initRes.connection_data?.redirect_url ??
      null;
    const connectedAccountId = initRes.connected_account_id ?? initRes.id ?? null;

    // Step 3: persist a pending record so the UI can show status.
    const db = await connectDB();
    const now = new Date().toISOString();
    await db.collection(COLLECTIONS.integrations).updateOne(
      { id },
      {
        $set: {
          id,
          provider: "composio",
          status: redirectUrl ? "pending" : "connected",
          composio: {
            toolkitSlug,
            authConfigId,
            connectedAccountId,
            userId: effectiveUser,
          },
          meta: { name: def.name, category: def.category, authMethod: def.authMethod },
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );

    return new Response(JSON.stringify({
      redirectUrl,
      connectedAccountId,
      status: redirectUrl ? "pending" : "connected",
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Connect failed" }), { status: 500 });
  }
}
