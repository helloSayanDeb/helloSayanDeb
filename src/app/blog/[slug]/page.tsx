import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import 'katex/dist/katex.min.css';
import {
  getAllPostSlugs,
  getAllPosts,
  getPostBySlug,
} from '@/lib/blog/repository';
import { formatPostDate } from '@/lib/blog/format';
import { renderBlogPostContent } from '@/lib/blog/render';
import { SiteShell } from '@/components/SiteShell';
import { ReadingProgressBar } from '@/components/blog/ReadingProgressBar';
import { CopyUrlButton } from '@/components/blog/CopyUrlButton';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/SiteIcons';

export const revalidate = 3600;

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Article Not Found — Sayan Deb',
    };
  }

  return {
    title: `${post.title} — Sayan Deb`,
    description: post.excerpt,
    keywords: [...post.tags, post.category, 'Sayan Deb', 'Engineering Blog'],
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author?.name || 'Sayan Deb'],
      ...(post.coverImage?.url ? { images: [post.coverImage.url] } : {}),
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([
    getPostBySlug(slug),
    getAllPosts(),
  ]);

  if (!post) {
    notFound();
  }

  const { content, toc } = await renderBlogPostContent(post);
  const currentIdx = allPosts.findIndex((p) => p.slug === post.slug);
  const prevPost =
    currentIdx >= 0 && currentIdx + 1 < allPosts.length
      ? allPosts[currentIdx + 1]
      : null;
  const nextPost = currentIdx > 0 ? allPosts[currentIdx - 1] : null;

  return (
    <SiteShell>
      <ReadingProgressBar targetId="article-body" />

      <article className="sd-article-page">
        <header className="sd-article-hero">
          <div className="sd-article-nav-bar">
            <Link href="/blog" className="sd-btn sd-btn-ghost sd-btn-sm">
              <ArrowLeftIcon />
              All posts
            </Link>

            <div className="sd-article-top-actions">
              <CopyUrlButton />
            </div>
          </div>

          <div className="sd-article-meta-row">
            <span className="sd-eyebrow">{post.category}</span>
            <span className="sd-mono-id">
              {formatPostDate(post.publishedAt)} · {post.readingTimeMinutes} min
              read · {post.wordCount} words
            </span>
          </div>

          <h1 className="sd-article-title">{post.title}</h1>

          <p className="sd-lead sd-article-excerpt">{post.excerpt}</p>

          <div className="sd-article-tags">
            {post.tags.map((tag) => (
              <span key={tag} className="sd-stack-tag">
                #{tag}
              </span>
            ))}
          </div>

          <dl className="sd-article-byline">
            <div>
              <dt>Author</dt>
              <dd>{post.author?.name || 'Sayan Deb'}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{formatPostDate(post.publishedAt)}</dd>
            </div>
            {post.updatedAt && (
              <div>
                <dt>Updated</dt>
                <dd>{formatPostDate(post.updatedAt)}</dd>
              </div>
            )}
            <div>
              <dt>Topic</dt>
              <dd>{post.category}</dd>
            </div>
          </dl>

          {post.coverImage?.url && (
            <figure className="sd-article-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImage.url} alt={post.coverImage.alt} />
              {post.coverImage.caption && (
                <figcaption>{post.coverImage.caption}</figcaption>
              )}
            </figure>
          )}
        </header>

        {toc.length > 0 && (
          <details className="article-index">
            <summary>In this article</summary>
            <nav aria-label="Article sections">
              {toc.map((item) => (
                <a
                  key={item.id}
                  href={'#' + item.id}
                  style={{ paddingLeft: Math.max(0, item.level - 2) * 16 }}
                >
                  {item.text}
                </a>
              ))}
            </nav>
          </details>
        )}

        <div id="article-body" className="sd-article-body-wrap">
          <div className="sd-prose">{content}</div>
        </div>

        {(prevPost || nextPost) && (
          <nav className="sd-article-pager" aria-label="Adjacent blog articles">
            <div className="sd-article-pager-cell">
              {prevPost ? (
                <Link href={`/blog/${prevPost.slug}`} className="sd-pager-link">
                  <span className="sd-eyebrow">
                    <ArrowLeftIcon />
                    Older dispatch
                  </span>
                  <strong>{prevPost.title}</strong>
                </Link>
              ) : (
                <div className="sd-pager-empty">
                  <span className="sd-eyebrow">Archive Start</span>
                  <p>Earliest engineering note in this index.</p>
                </div>
              )}
            </div>

            <div className="sd-article-pager-cell sd-article-pager-right">
              {nextPost ? (
                <Link href={`/blog/${nextPost.slug}`} className="sd-pager-link">
                  <span className="sd-eyebrow">
                    Newer dispatch
                    <ArrowRightIcon />
                  </span>
                  <strong>{nextPost.title}</strong>
                </Link>
              ) : (
                <Link href="/blog" className="sd-pager-link">
                  <span className="sd-eyebrow">
                    Full Index
                    <ArrowRightIcon />
                  </span>
                  <strong>Browse all notes &amp; essays</strong>
                </Link>
              )}
            </div>
          </nav>
        )}
      </article>
    </SiteShell>
  );
}
