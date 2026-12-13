import crypto from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import type { NextRequest } from 'next/server';

function timingSafeMatch(provided: string, expected: string): boolean {
  const hashA = crypto.createHash('sha256').update(provided).digest();
  const hashB = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function extractSecret(request: NextRequest): string {
  const headerSecret = request.headers.get('x-revalidate-secret')?.trim();
  if (headerSecret) return headerSecret;

  const authHeader = request.headers.get('authorization')?.trim();
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  return request.nextUrl.searchParams.get('secret')?.trim() || '';
}

interface RevalidatePayload {
  _type?: string;
  slug?: string | { current?: string };
  paths?: string[];
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.REVALIDATE_SECRET?.trim() || '';

  if (!expectedSecret) {
    return Response.json(
      {
        revalidated: false,
        error: 'REVALIDATE_SECRET is not configured on the server.',
      },
      { status: 503 }
    );
  }

  const providedSecret = extractSecret(request);
  if (!providedSecret || !timingSafeMatch(providedSecret, expectedSecret)) {
    return Response.json(
      {
        revalidated: false,
        error: 'Invalid or missing revalidation secret.',
      },
      { status: 401 }
    );
  }

  let body: RevalidatePayload = {};
  try {
    const text = await request.text();
    if (text.trim()) {
      body = JSON.parse(text) as RevalidatePayload;
    }
  } catch {
    return Response.json(
      {
        revalidated: false,
        error: 'Malformed JSON webhook payload.',
      },
      { status: 400 }
    );
  }

  const rawSlug =
    typeof body.slug === 'string'
      ? body.slug
      : body.slug && typeof body.slug === 'object'
      ? body.slug.current
      : undefined;

  const slug =
    typeof rawSlug === 'string' && /^[a-z0-9-]+$/i.test(rawSlug.trim())
      ? rawSlug.trim().toLowerCase()
      : undefined;

  const revalidatedTags: string[] = [];
  const revalidatedPaths: string[] = [];

  if (body._type === 'siteSettings') {
    revalidateTag('site-settings', { expire: 0 });
    revalidatedTags.push('site-settings');
    revalidatePath('/');
    revalidatedPaths.push('/');
  } else {
    revalidateTag('blog', { expire: 0 });
    revalidatedTags.push('blog');

    revalidatePath('/');
    revalidatePath('/blog');
    revalidatedPaths.push('/', '/blog');

    if (slug) {
      revalidateTag(`blog:${slug}`, { expire: 0 });
      revalidatedTags.push(`blog:${slug}`);

      const postPath = `/blog/${slug}`;
      revalidatePath(postPath);
      revalidatedPaths.push(postPath);
    } else {
      revalidatePath('/blog/[slug]', 'page');
      revalidatedPaths.push('/blog/[slug]');
    }
  }

  if (Array.isArray(body.paths)) {
    for (const p of body.paths) {
      if (typeof p === 'string' && p.startsWith('/')) {
        revalidatePath(p);
        if (!revalidatedPaths.includes(p)) {
          revalidatedPaths.push(p);
        }
      }
    }
  }

  return Response.json({
    revalidated: true,
    now: new Date().toISOString(),
    slug: slug ?? null,
    tags: revalidatedTags,
    paths: revalidatedPaths,
  });
}
