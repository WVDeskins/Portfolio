import 'server-only';
import { createHash } from 'crypto';
import { Client } from '@notionhq/client';
import { cache } from 'react';
import { mockProjects, mockBlocks } from './mock';
import { site } from './site';

export type Project = {
  id: string;
  title: string;
  company: string;
  status: 'Published' | 'Coming soon';
  order: number;
  slug: string;
  role: string;
  myRole: string[]; // paragraphs in the role modal
  team: string[];
  teamSize: string;
  industry: string;
  year: string;
  cover: string | null; // src for <img>, or null
  coverBg: string;
  coverShadow: boolean;
  alt: string;
};

export type RichText = {
  plain_text: string;
  href: string | null;
  annotations: { bold: boolean; italic: boolean; code: boolean; strikethrough: boolean; underline: boolean };
};

export type Block = {
  id: string;
  type: string;
  children?: Block[];
  // the payload for block.type, e.g. block.paragraph
  [key: string]: any;
};

// Sample data for `npm run preview`, and for Vercel previews that don't have the Notion settings.
// The live site never uses it: without the settings, its build stops with an error.
const MOCK = process.env.NOTION_MOCK === '1'
  || (process.env.VERCEL_ENV === 'preview' && !(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID));
const notion = new Client({ auth: process.env.NOTION_TOKEN });

// Notion allows about 3 requests a second and refuses the rest. A build loads every page at once,
// so run a few requests at a time and try again when Notion is busy.
const MAX_AT_ONCE = 3;
const MAX_TRIES = 7;
let running = 0;
const waiting: (() => void)[] = [];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function shouldRetry(e: any) {
  return e?.status === 429 || e?.status === 409 || e?.status >= 500
    || e?.code === 'notionhq_client_request_timeout'
    || ['ECONNRESET', 'ETIMEDOUT', 'EAI_AGAIN'].includes(e?.code);
}

async function ask<T>(request: () => Promise<T>): Promise<T> {
  if (running >= MAX_AT_ONCE) await new Promise<void>((go) => waiting.push(go));
  else running++;
  try {
    for (let n = 1; ; n++) {
      try {
        return await request();
      } catch (e: any) {
        if (n >= MAX_TRIES || !shouldRetry(e)) throw e;
        const asked = Number(e.headers?.get?.('retry-after')) * 1000 || 0;
        await sleep(Math.max(asked, Math.min(500 * 2 ** (n - 1), 6000)) + Math.random() * 300);
      }
    }
  } finally {
    const next = waiting.shift(); // hand the spot to the next request, or free it
    if (next) next(); else running--;
  }
}

function requireEnv() {
  if (!process.env.NOTION_TOKEN || !process.env.NOTION_DATABASE_ID) {
    throw new Error('Set NOTION_TOKEN and NOTION_DATABASE_ID (or NOTION_MOCK=1 to preview with sample data).');
  }
}

const text = (p: any) => (p?.rich_text ?? p?.title ?? []).map((t: any) => t.plain_text).join('').trim();
const lines = (p: any) => text(p).split('\n').map((s: string) => s.trim()).filter(Boolean);
const toSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const hex = (s: string) => (/^#[0-9a-f]{3,8}$/i.test(s) ? s : '');

/** A short id for an uploaded file. The part of its link before "?" stays the same until the file is replaced. */
const fileVersion = (f: any) => createHash('sha1')
  .update(String(f.external?.url ?? f.file?.url ?? '').split('?')[0]).digest('hex').slice(0, 10);

/** Swap in a local cover from site.covers when one is set for this slug. */
export function withLocalCover(p: Project): Project {
  const c = site.covers[p.slug];
  return c ? { ...p, cover: c.src, coverBg: c.bg, coverShadow: false, alt: c.alt } : p;
}

function toProject(page: any): Project {
  const pr = page.properties;
  const title = text(pr.Title);
  const status = pr.Status?.select?.name === 'Coming soon' ? 'Coming soon' : 'Published';
  const hasCover = (pr.Cover?.files ?? []).length > 0;
  return withLocalCover({
    id: page.id,
    title,
    company: pr.Company?.select?.name ?? '',
    status,
    order: pr.Order?.number ?? 999,
    slug: text(pr.Slug) || toSlug(title),
    role: text(pr.Role),
    myRole: lines(pr['My role']),
    team: lines(pr.Team),
    teamSize: text(pr['Team size']),
    industry: text(pr.Industry),
    year: text(pr.Year),
    // Notion file links expire after an hour, so covers go through our own image route. That route is
    // cached for a week, so ?v= changes with the uploaded file and a new cover shows right away.
    cover: hasCover ? `/api/img/cover/${page.id}?v=${fileVersion(pr.Cover.files[0])}` : null,
    coverBg: hex(text(pr['Cover background'])) || (status === 'Coming soon' ? '#e7e7e7' : '#efefef'),
    coverShadow: !!pr['Cover shadow']?.checkbox,
    alt: text(pr.Summary) || title,
  });
}

/** All projects that aren't drafts, in Order. Cached per request. */
export const getProjects = cache(async (): Promise<Project[]> => {
  if (MOCK) return mockProjects;
  requireEnv();
  const results: any[] = [];
  let cursor: string | undefined;
  do {
    const res = await ask(() => notion.databases.query({
      database_id: process.env.NOTION_DATABASE_ID!,
      start_cursor: cursor,
      filter: { property: 'Status', select: { does_not_equal: 'Draft' } },
      sorts: [{ property: 'Order', direction: 'ascending' }],
    }));
    results.push(...res.results);
    cursor = res.has_more ? res.next_cursor ?? undefined : undefined;
  } while (cursor);
  return results.map(toProject).filter((p) => p.title && p.company);
});

/** A page's content blocks, with children loaded for columns, lists and toggles. */
export async function getBlocks(pageId: string, depth = 0): Promise<Block[]> {
  if (MOCK) return mockBlocks;
  requireEnv();
  const blocks: Block[] = [];
  let cursor: string | undefined;
  do {
    const res = await ask(() => notion.blocks.children.list({ block_id: pageId, start_cursor: cursor, page_size: 100 }));
    blocks.push(...(res.results as Block[]));
    cursor = res.has_more ? res.next_cursor ?? undefined : undefined;
  } while (cursor);
  if (depth < 3) {
    await Promise.all(
      blocks.filter((b: any) => b.has_children).map(async (b) => { b.children = await getBlocks(b.id, depth + 1); })
    );
  }
  return blocks;
}

/** Fresh, short-lived URL for a cover, an image block or a video block. */
export async function getImageUrl(kind: 'cover' | 'block' | 'video', id: string): Promise<string | null> {
  requireEnv();
  if (kind === 'cover') {
    const page: any = await ask(() => notion.pages.retrieve({ page_id: id }));
    const f = page.properties?.Cover?.files?.[0];
    return f ? (f.type === 'external' ? f.external.url : f.file.url) : null;
  }
  const block: any = await ask(() => notion.blocks.retrieve({ block_id: id }));
  const img = kind === 'video' ? block.video : block.image;
  return img ? (img.type === 'external' ? img.external.url : img.file.url) : null;
}
