import type {
  BlogPost,
  BlogPostSummary,
  SanityPortableBlock,
  SiteFocusStatus,
} from '@/types';
import { sanityFetch } from '@/lib/sanity/client';
import { isSanityConfigured } from '@/lib/sanity/config';
import {
  ALL_POSTS_QUERY,
  POST_BY_SLUG_QUERY,
  SITE_SETTINGS_QUERY,
} from '@/lib/sanity/queries';
import {
  estimateReadingMetrics,
  loadLocalDraftBySlug,
  loadLocalDraftSummaries,
} from './local-drafts';

interface SanityRawPost {
  slug: string;
  title: string;
  excerpt?: string;
  publishedAt?: string;
  updatedAt?: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  equationPreview?: string;
  author?: { name?: string; role?: string };
  coverImage?: {
    url?: string;
    alt?: string;
    caption?: string;
    width?: number;
    height?: number;
  };
  markdownBody?: string;
  body?: SanityPortableBlock[];
  wordCount?: number;
  ptCharCount?: number;
  mdCharCount?: number;
}

const DEFAULT_FOCUS: SiteFocusStatus = {
  currentlyExploring:
    'Incremental TeX AST parsing, low-level C++ tooling, quantitative simulation & Web3 internals.',
  recentlyShipped:
    'Vezquill (LaTeX Workstation), GestureLite & ArthaDvisor v2.0.',
  source: 'local',
};

function getLocalDraftMode(): 'auto' | 'true' | 'false' {
  const mode = process.env.ENABLE_LOCAL_DRAFTS?.trim().toLowerCase();
  if (mode === 'true') return 'true';
  if (mode === 'false') return 'false';
  return 'auto';
}

function extractPortableTextPlainText(blocks: SanityPortableBlock[] = []): string {
  return blocks
    .map((block) => {
      if (typeof block.code === 'string') return block.code;
      if (typeof block.text === 'string') return block.text;
      if (Array.isArray(block.children)) {
        return block.children.map((span) => span.text || '').join(' ');
      }
      return '';
    })
    .join(' ');
}

function normalizeSanityPostSummary(raw: SanityRawPost): BlogPostSummary {
  const ptWordEst =
    typeof raw.ptCharCount === 'number' && raw.ptCharCount > 0
      ? Math.max(1, Math.round(raw.ptCharCount / 5.5))
      : 0;
  const mdWordEst =
    typeof raw.mdCharCount === 'number' && raw.mdCharCount > 0
      ? Math.max(1, Math.round(raw.mdCharCount / 6))
      : 0;

  const wordCount =
    typeof raw.wordCount === 'number' && raw.wordCount > 0
      ? Math.round(raw.wordCount)
      : raw.markdownBody
      ? estimateReadingMetrics(raw.markdownBody).wordCount
      : raw.body
      ? estimateReadingMetrics(extractPortableTextPlainText(raw.body)).wordCount
      : ptWordEst || mdWordEst || 450;

  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 210));
  const publishedAt = raw.publishedAt
    ? raw.publishedAt.slice(0, 10)
    : '2026-12-01';

  return {
    slug: raw.slug,
    title: raw.title,
    excerpt: raw.excerpt || '',
    publishedAt,
    updatedAt: raw.updatedAt ? raw.updatedAt.slice(0, 10) : undefined,
    category: raw.category || 'Engineering',
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    readingTimeMinutes,
    wordCount,
    featured: Boolean(raw.featured),
    draft: false,
    source: 'sanity',
    equationPreview: raw.equationPreview,
    author: {
      name: raw.author?.name || 'Sayan Deb',
      role: raw.author?.role || 'Software Developer',
    },
    coverImage: raw.coverImage?.url
      ? {
          url: raw.coverImage.url,
          alt: raw.coverImage.alt || raw.title,
          caption: raw.coverImage.caption,
          width: raw.coverImage.width,
          height: raw.coverImage.height,
        }
      : undefined,
  };
}

export async function getAllPosts(): Promise<BlogPostSummary[]> {
  const mode = getLocalDraftMode();
  let sanityPosts: BlogPostSummary[] = [];

  if (isSanityConfigured()) {
    const raw = await sanityFetch<SanityRawPost[]>({
      query: ALL_POSTS_QUERY,
      tags: ['blog'],
      revalidate: 3600,
    });
    if (Array.isArray(raw)) {
      sanityPosts = raw
        .filter((item) => item && typeof item.slug === 'string' && item.slug.length > 0)
        .map(normalizeSanityPostSummary);
    }
  }

  let localPosts: BlogPostSummary[] = [];
  if (mode === 'true' || (mode === 'auto' && sanityPosts.length === 0)) {
    localPosts = await loadLocalDraftSummaries();
  }

  const merged = new Map<string, BlogPostSummary>();
  for (const post of localPosts) {
    merged.set(post.slug, post);
  }
  // Sanity takes precedence on slug collision
  for (const post of sanityPosts) {
    merged.set(post.slug, post);
  }

  return Array.from(merged.values()).sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );
}

export async function getLatestPosts(limit = 3): Promise<BlogPostSummary[]> {
  const all = await getAllPosts();
  return all.slice(0, limit);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
    return null;
  }

  const mode = getLocalDraftMode();

  if (isSanityConfigured()) {
    const raw = await sanityFetch<SanityRawPost | null>({
      query: POST_BY_SLUG_QUERY,
      params: { slug: cleanSlug },
      tags: ['blog', `blog:${cleanSlug}`],
      revalidate: 3600,
    });

    if (raw && raw.slug) {
      const summary = normalizeSanityPostSummary(raw);
      const textForCount =
        raw.markdownBody || extractPortableTextPlainText(raw.body || []);
      const metrics = estimateReadingMetrics(textForCount);

      return {
        ...summary,
        wordCount: metrics.wordCount || summary.wordCount,
        readingTimeMinutes:
          metrics.readingTimeMinutes || summary.readingTimeMinutes,
        markdown: raw.markdownBody,
        portableText: raw.body,
      };
    }
  }

  if (mode !== 'false') {
    return loadLocalDraftBySlug(cleanSlug);
  }

  return null;
}

export async function getAllPostSlugs(): Promise<string[]> {
  const posts = await getAllPosts();
  return posts.map((p) => p.slug);
}

export async function getSiteFocus(): Promise<SiteFocusStatus> {
  if (!isSanityConfigured()) {
    return DEFAULT_FOCUS;
  }

  const settings = await sanityFetch<{
    currentlyExploring?: string;
    recentlyShipped?: string;
    updatedAt?: string;
  } | null>({
    query: SITE_SETTINGS_QUERY,
    tags: ['site-settings'],
    revalidate: 3600,
  });

  if (
    settings &&
    (settings.currentlyExploring?.trim() || settings.recentlyShipped?.trim())
  ) {
    return {
      currentlyExploring:
        settings.currentlyExploring?.trim() || DEFAULT_FOCUS.currentlyExploring,
      recentlyShipped:
        settings.recentlyShipped?.trim() || DEFAULT_FOCUS.recentlyShipped,
      updatedAt: settings.updatedAt,
      source: 'sanity',
    };
  }

  return DEFAULT_FOCUS;
}

export function getBlogSourceStatus() {
  const sanityConfigured = isSanityConfigured();
  const mode = getLocalDraftMode();
  return {
    sanityConfigured,
    localDraftMode: mode,
  };
}
