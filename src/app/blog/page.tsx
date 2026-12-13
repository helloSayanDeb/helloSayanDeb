import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import 'katex/dist/katex.min.css';
import { getAllPosts } from '@/lib/blog/repository';
import { formatPostDate, renderInlineKatexHtml } from '@/lib/blog/format';
import { SiteShell } from '@/components/SiteShell';
import { BlueprintDivider } from '@/components/BlueprintDivider';
import { BlogIndexClient, type BlogCardItem } from '@/components/blog/BlogIndexClient';
import { ArrowLeftIcon } from '@/components/SiteIcons';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Blog & Engineering Notes — Sayan Deb',
  description:
    'Technical essays, architecture notes, quantitative simulation experiments, and build logs by Sayan Deb.',
  openGraph: {
    title: 'Blog & Engineering Notes — Sayan Deb',
    description:
      'Systems engineering, LaTeX AST tooling, computer vision, and quantitative modeling notes.',
    type: 'website',
  },
};

export default async function BlogIndexPage() {
  const posts = await getAllPosts();

  const cardItems: BlogCardItem[] = posts.map((post) => ({
    ...post,
    formattedDate: formatPostDate(post.publishedAt),
    equationHtml: renderInlineKatexHtml(post.equationPreview),
  }));

  const uniqueCategories = new Set(posts.map((p) => p.category)).size;
  const totalMinutes = posts.reduce((acc, p) => acc + p.readingTimeMinutes, 0);
  const latestFormatted = posts[0]
    ? formatPostDate(posts[0].publishedAt)
    : '—';

  return (
    <SiteShell>
      <section className="sd-subhero" aria-labelledby="blog-page-title">
        <div className="sd-subhero-top">
          <Link href="/" className="sd-text-link">
            <ArrowLeftIcon />
            Back to portfolio
          </Link>
          <span className="sd-badge">Journal // Kolkata, IN</span>
        </div>

        <p className="sd-eyebrow" style={{ marginTop: '20px' }}>
          <span className="sd-dot-pulse" aria-hidden="true" />
          Journal // Engineering Notes &amp; Build Logs
        </p>

        <h1 id="blog-page-title" className="sd-subhero-title">
          Writing on systems,
          <br />
          <span>math &amp; software craft.</span>
        </h1>

        <p className="sd-lead sd-subhero-lead">
          Field notes from building Vezquill, GestureLite, ArthaDvisor, and
          systems tooling—covering local TeX toolchains, quantitative modeling,
          and browser vision pipelines.
        </p>

        <dl className="sd-stats-strip sd-subhero-stats" aria-label="Journal overview">
          <div className="sd-stat-cell">
            <dt>Published entries</dt>
            <dd>{String(posts.length).padStart(2, '0')}</dd>
          </div>
          <div className="sd-stat-cell">
            <dt>Engineering tracks</dt>
            <dd>{String(uniqueCategories).padStart(2, '0')}</dd>
          </div>
          <div className="sd-stat-cell">
            <dt>Total read time</dt>
            <dd>{String(totalMinutes).padStart(2, '0')}m</dd>
          </div>
          <div className="sd-stat-cell">
            <dt>Latest dispatch</dt>
            <dd className="sd-stat-date">{latestFormatted}</dd>
          </div>
        </dl>
      </section>

      <BlueprintDivider fig="FIG. B01" label="ARCHIVE // INDEX & SEARCH" />

      <BlogIndexClient posts={cardItems} />
    </SiteShell>
  );
}
