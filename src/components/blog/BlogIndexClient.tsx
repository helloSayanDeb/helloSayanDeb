'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type { BlogPostSummary } from '@/types';
import {
  ArrowRightIcon,
  CloseIcon,
  SearchIcon,
} from '@/components/SiteIcons';

export interface BlogCardItem extends BlogPostSummary {
  formattedDate: string;
  equationHtml: string | null;
}

interface BlogIndexClientProps {
  posts: BlogCardItem[];
}

export function BlogIndexClient({ posts }: BlogIndexClientProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      counts.set(post.category, (counts.get(post.category) || 0) + 1);
    }
    return [
      { label: 'All', count: posts.length },
      ...Array.from(counts.entries()).map(([label, count]) => ({
        label,
        count,
      })),
    ];
  }, [posts]);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.tags) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 12);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }
      if (selectedTag && !post.tags.includes(selectedTag)) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        post.title,
        post.excerpt,
        post.category,
        ...post.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [posts, query, selectedCategory, selectedTag]);

  const isFiltered =
    query.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedTag !== null;

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedTag(null);
  };

  if (posts.length === 0) {
    return (
      <section className="sd-section" aria-label="Blog articles">
        <div className="sd-blog-empty">
          <p className="sd-eyebrow">0 Dispatches</p>
          <h3>No posts published yet.</h3>
          <p className="sd-sec-desc">
            Engineering notes, architecture write-ups, and build logs will appear
            here once published.
          </p>
          <Link href="/" className="sd-btn sd-btn-ghost sd-btn-sm">
            Back to portfolio
            <ArrowRightIcon />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="sd-section" aria-label="Blog articles">
      <div className="sd-blog-toolbar">
        <div className="sd-blog-search-wrap">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts by title, stack, math, or topic..."
            aria-label="Search blog posts"
            className="sd-blog-search"
          />
          {query && (
            <button
              type="button"
              className="sd-blog-search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        <div
          className="sd-filters sd-blog-cats"
          role="group"
          aria-label="Filter posts by category"
        >
          {categories.map((cat) => (
            <button
              key={cat.label}
              type="button"
              className="sd-chip"
              aria-pressed={selectedCategory === cat.label}
              onClick={() => setSelectedCategory(cat.label)}
            >
              <span>{cat.label}</span>
              <b>{cat.count}</b>
            </button>
          ))}
        </div>
      </div>

      {allTags.length > 0 && (
        <div className="sd-blog-tag-bar" role="group" aria-label="Filter by tag">
          <span className="sd-mono-id">Tags:</span>
          {allTags.map(([tag, count]) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                className={`sd-tag-filter ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => setSelectedTag(active ? null : tag)}
              >
                <span>#{tag}</span>
                <b>{count}</b>
              </button>
            );
          })}
          {isFiltered && (
            <button
              type="button"
              className="sd-text-link sd-blog-reset-inline"
              onClick={resetFilters}
            >
              Reset
            </button>
          )}
        </div>
      )}

      {filteredPosts.length === 0 ? (
        <div className="sd-blog-empty">
          <p className="sd-eyebrow">0 Results</p>
          <h3>No notes matched your current filter.</h3>
          <p className="sd-sec-desc">
            Try clearing the search query or selecting a broader engineering
            category.
          </p>
          <button
            type="button"
            className="sd-btn sd-btn-primary sd-btn-sm"
            onClick={resetFilters}
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="sd-blog-grid">
          {filteredPosts.map((post, idx) => {
            const isLead = !isFiltered && idx === 0;
            return (
              <article
                key={post.slug}
                className={`sd-bcard ${isLead ? 'sd-bcard-lead' : ''}`}
              >
                {isLead && (
                  <Link
                    href={`/blog/${post.slug}`}
                    className="sd-bcard-lead-visual"
                    aria-label={`Read featured article: ${post.title}`}
                  >
                    {post.coverImage?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.coverImage.url}
                        alt={post.coverImage.alt}
                        className="sd-bcard-cover-img"
                      />
                    ) : (
                      <div className="sd-bcard-blueprint">
                        <div className="sd-bcard-bp-head">
                          <span>FEATURED DISPATCH</span>
                          <span>{post.category.toUpperCase()}</span>
                        </div>
                        <div className="sd-bcard-bp-center">
                          {post.equationHtml ? (
                            <div
                              className="sd-bcard-bp-math"
                              dangerouslySetInnerHTML={{ __html: post.equationHtml }}
                            />
                          ) : (
                            <span className="sd-bcard-bp-slug">
                              /{post.slug}
                            </span>
                          )}
                        </div>
                        <div className="sd-bcard-bp-foot">
                          <span>{post.wordCount} WORDS</span>
                          <span>{post.readingTimeMinutes} MIN READ</span>
                        </div>
                      </div>
                    )}
                  </Link>
                )}

                <div className="sd-bcard-body">
                  <div className="sd-bcard-meta">
                    <span className="sd-mono-id">
                      {post.formattedDate} · {post.readingTimeMinutes} min read
                    </span>
                    <div className="sd-pcard-badges">
                      <span className="sd-badge">{post.category}</span>
                    </div>
                  </div>

                  <h2>
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>

                  <p className="sd-bcard-excerpt">{post.excerpt}</p>

                  {!isLead && post.equationHtml && (
                    <div
                      className="sd-wcard-eq"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: post.equationHtml }}
                    />
                  )}

                  <div className="sd-bcard-tags" aria-label="Post tags">
                    {post.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className={`sd-stack-tag sd-stack-tag-btn ${
                          selectedTag === tag ? 'is-active' : ''
                        }`}
                        onClick={() =>
                          setSelectedTag(selectedTag === tag ? null : tag)
                        }
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  <div className="sd-bcard-foot">
                    <span className="sd-mono-id">{post.wordCount} words</span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="sd-btn sd-btn-ghost sd-btn-sm"
                    >
                      Read article
                      <ArrowRightIcon />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
