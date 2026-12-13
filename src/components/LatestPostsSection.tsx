import React from 'react';
import Link from 'next/link';
import 'katex/dist/katex.min.css';
import type { BlogPostSummary } from '@/types';
import { formatPostDate, renderInlineKatexHtml } from '@/lib/blog/format';
import { ArrowRightIcon } from './SiteIcons';

export function LatestPostsSection({
  posts,
  totalCount,
}: {
  posts: BlogPostSummary[];
  totalCount?: number;
}) {
  const latestThree = posts.slice(0, 3);
  const archiveCount = totalCount ?? posts.length;

  return (
    <section
      id="writing"
      className="sd-section"
      aria-labelledby="writing-title"
    >
      <div className="sd-sec-head sd-sec-head-wrap">
        <div>
          <p className="sd-eyebrow">05 // Writing &amp; Dispatches</p>
          <h2 id="writing-title" className="sd-h2">
            Latest engineering notes
          </h2>
          <p className="sd-sec-desc" style={{ marginTop: '12px' }}>
            Deep dives into AST compilation, quantitative risk kernels, and
            real-time computer vision pipelines.
          </p>
        </div>

        <Link href="/blog" className="sd-btn sd-btn-ghost sd-blog-more-top">
          All posts
          <ArrowRightIcon />
        </Link>
      </div>

      {latestThree.length > 0 ? (
        <div className="sd-writing-grid">
          {latestThree.map((post, idx) => {
            const mathHtml = renderInlineKatexHtml(post.equationPreview);
            return (
              <article key={post.slug} className="sd-wcard">
                <div className="sd-wcard-top">
                  <span className="sd-mono-id">
                    {String(idx + 1).padStart(2, '0')} · {post.category}
                  </span>
                  <div className="sd-wcard-badges">
                    <span className="sd-badge">{post.readingTimeMinutes} min read</span>
                  </div>
                </div>

                <h3>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h3>

                <p className="sd-wcard-excerpt">{post.excerpt}</p>

                {mathHtml && (
                  <div
                    className="sd-wcard-eq"
                    aria-hidden="true"
                    dangerouslySetInnerHTML={{ __html: mathHtml }}
                  />
                )}

                <div className="sd-wcard-tags" aria-label="Post tags">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="sd-stack-tag">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="sd-wcard-foot">
                  <time dateTime={post.publishedAt}>
                    {formatPostDate(post.publishedAt)}
                  </time>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="sd-text-link sd-wcard-read"
                  >
                    Read note
                    <ArrowRightIcon />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="sd-wcard-empty">
          <p className="sd-lead">No dispatches published yet.</p>
          <Link href="/blog" className="sd-btn sd-btn-ghost sd-btn-sm">
            Visit Blog
            <ArrowRightIcon />
          </Link>
        </div>
      )}

      <div className="sd-writing-more-bar">
        <span className="sd-mono-id">
          {archiveCount > 0
            ? `${archiveCount} ${archiveCount === 1 ? 'post' : 'posts'} published`
            : 'Engineering journal'}
        </span>
        <Link href="/blog" className="sd-more-arrow-link">
          <span>Explore full blog archive</span>
          <span className="sd-more-arrow-circle" aria-hidden="true">
            <ArrowRightIcon />
          </span>
        </Link>
      </div>
    </section>
  );
}
