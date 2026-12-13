import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import type { BlogPost, BlogPostSummary } from '@/types';

const DRAFTS_DIR = path.join(process.cwd(), 'content', 'drafts');

function normalizeDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value.trim());
    if (!Number.isNaN(parsed.getTime())) {
      return value.trim().length <= 10
        ? value.trim()
        : parsed.toISOString().slice(0, 10);
    }
    return value.trim();
  }
  return '2026-12-01';
}

export function estimateReadingMetrics(text: string): {
  wordCount: number;
  readingTimeMinutes: number;
} {
  const clean = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' math ')
    .replace(/\$[^$\n]+\$/g, ' math ')
    .replace(/[#>*_`|[\]()]/g, ' ')
    .trim();

  const words = clean ? clean.split(/\s+/).filter(Boolean).length : 0;
  const readingTimeMinutes = Math.max(1, Math.ceil(words / 210));
  return { wordCount: words, readingTimeMinutes };
}

function sanitizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

function slugFromFilename(filename: string): string {
  return sanitizeSlug(filename.replace(/\.(md|mdx)$/i, '').replace(/^\d+-/, ''));
}

async function readDraftFile(fileName: string): Promise<BlogPost | null> {
  const fullPath = path.join(DRAFTS_DIR, fileName);
  const raw = await fs.readFile(fullPath, 'utf8');
  const parsed = matter(raw);
  const data = parsed.data as Record<string, unknown>;

  if (data.hidden === true || data.status === 'template') {
    return null;
  }

  const fallbackSlug = slugFromFilename(fileName) || 'untitled-note';
  const title =
    typeof data.title === 'string' && data.title.trim()
      ? data.title.trim()
      : fallbackSlug;

  const frontmatterSlug =
    typeof data.slug === 'string' ? sanitizeSlug(data.slug) : '';
  const slug = frontmatterSlug || fallbackSlug;

  const excerpt =
    typeof data.excerpt === 'string' && data.excerpt.trim()
      ? data.excerpt.trim()
      : parsed.content.trim().slice(0, 180);

  const category =
    typeof data.category === 'string' && data.category.trim()
      ? data.category.trim()
      : 'Engineering';

  const tags = Array.isArray(data.tags)
    ? data.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const publishedAt = normalizeDate(data.publishedAt);
  const updatedAt = data.updatedAt ? normalizeDate(data.updatedAt) : undefined;
  const { wordCount, readingTimeMinutes } = estimateReadingMetrics(parsed.content);

  let coverImage: BlogPost['coverImage'];
  if (
    data.coverImage &&
    typeof data.coverImage === 'object' &&
    typeof (data.coverImage as { url?: unknown }).url === 'string'
  ) {
    const img = data.coverImage as {
      url: string;
      alt?: string;
      caption?: string;
    };
    coverImage = {
      url: img.url,
      alt: img.alt || title,
      caption: img.caption,
    };
  }

  let author: BlogPost['author'] = {
    name: 'Sayan Deb',
    role: 'Software Developer',
  };
  if (data.author && typeof data.author === 'object') {
    const a = data.author as { name?: string; role?: string };
    author = {
      name: a.name || 'Sayan Deb',
      role: a.role || 'Software Developer',
    };
  }

  return {
    slug,
    title,
    excerpt,
    publishedAt,
    updatedAt,
    category,
    tags,
    readingTimeMinutes,
    wordCount,
    featured: data.featured === true,
    draft: data.draft !== false,
    source: 'local-draft',
    equationPreview:
      typeof data.equationPreview === 'string' && data.equationPreview.trim()
        ? data.equationPreview.trim()
        : undefined,
    coverImage,
    author,
    markdown: parsed.content,
  };
}

export async function loadLocalDraftPosts(): Promise<BlogPost[]> {
  try {
    const entries = await fs.readdir(DRAFTS_DIR, { withFileTypes: true });
    const files = entries
      .filter((entry) => {
        if (!entry.isFile()) return false;
        const name = entry.name;
        if (name.startsWith('_') || name.startsWith('.')) return false;
        if (name.toLowerCase() === 'readme.md') return false;
        return /\.(md|mdx)$/i.test(name);
      })
      .map((entry) => entry.name)
      .sort();

    const parsed = await Promise.all(files.map((file) => readDraftFile(file)));
    const seen = new Map<string, BlogPost>();
    for (const post of parsed) {
      if (!post) continue;
      if (!seen.has(post.slug)) {
        seen.set(post.slug, post);
      }
    }
    return Array.from(seen.values()).sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt)
    );
  } catch {
    return [];
  }
}

export async function loadLocalDraftSummaries(): Promise<BlogPostSummary[]> {
  const posts = await loadLocalDraftPosts();
  return posts.map((post) => {
    const { markdown: _unused, ...summary } = post;
    void _unused;
    return summary;
  });
}

export async function loadLocalDraftBySlug(
  slug: string
): Promise<BlogPost | null> {
  const posts = await loadLocalDraftPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}
