const SANITY_ID_RE = /^[a-z0-9-]+$/;

export const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() || '',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || 'production',
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || '2025-01-01',
  readToken: process.env.SANITY_API_READ_TOKEN?.trim() || '',
};

export function isSanityConfigured(): boolean {
  return (
    sanityConfig.projectId.length > 0 &&
    SANITY_ID_RE.test(sanityConfig.projectId) &&
    sanityConfig.dataset.length > 0
  );
}
