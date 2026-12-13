import { isSanityConfigured, sanityConfig } from './config';

interface SanityFetchOptions {
  query: string;
  params?: Record<string, string | number | boolean>;
  tags?: string[];
  revalidate?: number | false;
}

interface SanityQueryResponse<T> {
  result: T;
}

export async function sanityFetch<T>({
  query,
  params = {},
  tags = ['blog'],
  revalidate = 3600,
}: SanityFetchOptions): Promise<T | null> {
  if (!isSanityConfigured()) {
    return null;
  }

  const host = sanityConfig.readToken
    ? `${sanityConfig.projectId}.api.sanity.io`
    : `${sanityConfig.projectId}.apicdn.sanity.io`;

  const url = new URL(
    `https://${host}/v${sanityConfig.apiVersion}/data/query/${sanityConfig.dataset}`
  );
  url.searchParams.set('query', query);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(`$${key}`, JSON.stringify(value));
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (sanityConfig.readToken) {
    headers.Authorization = `Bearer ${sanityConfig.readToken}`;
  }

  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers,
      next: {
        revalidate,
        tags,
      },
    });

    if (!res.ok) {
      console.warn(`[Sanity] HTTP ${res.status} querying ${sanityConfig.dataset}`);
      return null;
    }

    const json = (await res.json()) as SanityQueryResponse<T>;
    return json.result ?? null;
  } catch (err) {
    console.warn('[Sanity] Fetch error:', err);
    return null;
  }
}
