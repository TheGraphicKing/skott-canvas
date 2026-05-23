import { MongoClient, Db } from "mongodb";

const DB_NAME = "marketing_os";

// ─── Connection singleton (dev hot-reload safe) ───────────────────────────────
declare global {
  // eslint-disable-next-line no-var
  var _mongoClient: MongoClient | undefined;
  var _mongoDb: Db | undefined;
}

let db: Db;

export async function connectDB(): Promise<Db> {
  const URI = process.env.MONGODB_URI;
  if (!URI) throw new Error("MONGODB_URI is not set in .env");

  if (process.env.NODE_ENV === "development" && global._mongoDb) {
    return global._mongoDb;
  }

  let client: MongoClient;
  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClient) global._mongoClient = new MongoClient(URI);
    client = global._mongoClient;
  } else {
    client = new MongoClient(URI);
  }

  await client.connect();
  db = client.db(DB_NAME);
  if (process.env.NODE_ENV === "development") global._mongoDb = db;
  return db;
}

// ─── Collection names ─────────────────────────────────────────────────────────
export const COLLECTIONS = {
  campaigns: "campaigns",
  nurtureWorkflows: "nurture_workflows",
  eventWorkflows: "event_workflows",
  socialStudios: "social_studios",
  contentStudios: "content_studios",
  emailStudios: "email_studios",
  creativeStudios: "creative_studios",
  decisions: "decisions",
  websiteOpsWorkflows: "website_ops_workflows",
  aeoScans: "aeo_scans",
  integrations: "integrations",
} as const;
