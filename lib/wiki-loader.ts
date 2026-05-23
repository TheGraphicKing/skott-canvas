import fs from "fs";
import path from "path";

export const WIKI_DIR = path.join(
  process.cwd(),
  "agents",
  "wiki-curator",
  "memory",
  "wiki"
);

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{0,80}$/;

const FOLDER_TO_TYPE = {
  entities: "entity",
  concepts: "concept",
  synthesis: "synthesis",
} as const;

export type WikiPageType = "entity" | "concept" | "synthesis";

export interface WikiPageMeta {
  slug: string;
  title: string;
  type: WikiPageType;
  category: string;
  updated: string;
  sources: string[];
  tags: string[];
  filePath: string;
  inboundLinks: number;
  outboundLinks: string[];
}

export function parseFrontmatter(content: string): {
  fm: Record<string, unknown>;
  body: string;
} {
  if (!content.startsWith("---")) return { fm: {}, body: content };
  const end = content.indexOf("\n---", 3);
  if (end < 0) return { fm: {}, body: content };
  const fmRaw = content.slice(3, end).trim();
  const body = content.slice(end + 4).replace(/^\n/, "");
  const fm: Record<string, unknown> = {};
  let currentKey = "";
  for (const line of fmRaw.split("\n")) {
    const m = line.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (m) {
      currentKey = m[1];
      const val = m[2].trim();
      if (val.startsWith("[")) {
        fm[currentKey] = val
          .slice(1, -1)
          .split(",")
          .map((s) => s.trim().replace(/['"]/g, ""))
          .filter(Boolean);
      } else if (val) {
        fm[currentKey] = val;
      } else {
        fm[currentKey] = [];
      }
    } else {
      const itemMatch = line.match(/^\s*-\s+(.+)$/);
      if (itemMatch && currentKey && Array.isArray(fm[currentKey])) {
        (fm[currentKey] as string[]).push(itemMatch[1].trim());
      }
    }
  }
  return { fm, body };
}

export function extractWikiLinks(body: string): string[] {
  const matches = body.matchAll(/\[\[([a-z0-9-]+)\]\]/g);
  const links = new Set<string>();
  for (const m of matches) links.add(m[1]);
  return Array.from(links);
}

export function loadAllPages(): WikiPageMeta[] {
  const pages: WikiPageMeta[] = [];
  const folders = Object.keys(FOLDER_TO_TYPE) as (keyof typeof FOLDER_TO_TYPE)[];

  for (const folder of folders) {
    const dir = path.join(WIKI_DIR, folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith(".md")) continue;
      const slug = file.replace(/\.md$/, "");
      if (!SLUG_REGEX.test(slug)) continue;
      const content = fs.readFileSync(path.join(dir, file), "utf-8");
      const { fm, body } = parseFrontmatter(content);
      const outbound = extractWikiLinks(body);
      pages.push({
        slug,
        title: (fm.title as string) || slug,
        type: FOLDER_TO_TYPE[folder],
        category: (fm.category as string) || "",
        updated: (fm.updated as string) || "",
        sources: Array.isArray(fm.sources) ? (fm.sources as string[]) : [],
        tags: Array.isArray(fm.tags) ? (fm.tags as string[]) : [],
        filePath: `agents/wiki-curator/memory/wiki/${folder}/${file}`,
        inboundLinks: 0,
        outboundLinks: outbound,
      });
    }
  }

  // Count inbound links
  for (const page of pages) {
    for (const target of page.outboundLinks) {
      const targetPage = pages.find((p) => p.slug === target);
      if (targetPage) targetPage.inboundLinks++;
    }
  }

  return pages;
}

export function findPage(
  slug: string
): { page: WikiPageMeta; body: string } | null {
  if (!SLUG_REGEX.test(slug)) return null;
  const folders = Object.keys(FOLDER_TO_TYPE) as (keyof typeof FOLDER_TO_TYPE)[];
  for (const folder of folders) {
    const fp = path.join(WIKI_DIR, folder, `${slug}.md`);
    const resolved = path.resolve(fp);
    if (!resolved.startsWith(path.resolve(WIKI_DIR) + path.sep)) continue;
    if (!fs.existsSync(fp)) continue;
    const content = fs.readFileSync(fp, "utf-8");
    const { fm, body } = parseFrontmatter(content);
    const outbound = extractWikiLinks(body);
    return {
      body,
      page: {
        slug,
        title: (fm.title as string) || slug,
        type: FOLDER_TO_TYPE[folder],
        category: (fm.category as string) || "",
        updated: (fm.updated as string) || "",
        sources: Array.isArray(fm.sources) ? (fm.sources as string[]) : [],
        tags: Array.isArray(fm.tags) ? (fm.tags as string[]) : [],
        filePath: `agents/wiki-curator/memory/wiki/${folder}/${slug}.md`,
        inboundLinks: 0,
        outboundLinks: outbound,
      },
    };
  }
  return null;
}

export function writeWikiPage(
  slug: string,
  folder: "entities" | "concepts" | "synthesis",
  content: string
): string {
  const dir = path.join(WIKI_DIR, folder);
  fs.mkdirSync(dir, { recursive: true });
  const fp = path.join(dir, `${slug}.md`);
  const resolved = path.resolve(fp);
  if (!resolved.startsWith(path.resolve(WIKI_DIR) + path.sep)) {
    throw new Error("Path traversal detected");
  }
  fs.writeFileSync(fp, content, "utf-8");
  return `agents/wiki-curator/memory/wiki/${folder}/${slug}.md`;
}
