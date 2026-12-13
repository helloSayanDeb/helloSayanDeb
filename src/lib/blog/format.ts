import katex from 'katex';

export function formatPostDate(isoDate: string): string {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function renderInlineKatexHtml(tex?: string): string | null {
  if (!tex || !tex.trim()) return null;
  try {
    return katex.renderToString(tex.trim(), {
      displayMode: false,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return null;
  }
}
