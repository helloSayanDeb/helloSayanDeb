'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type { BlogPostSummary } from '@/types';
import { Search, ArrowUpRight, SlidersHorizontal } from 'lucide-react';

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
      const haystack = [post.title, post.excerpt, post.category, ...post.tags]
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

  if (!posts.length)
    return <p className="frost empty">No notes published yet.</p>;
  return (
    <section className="journal" aria-label="Blog articles">
      <div className="journal-tools frost">
        <label>
          <Search size={17} />
          <input
            type="search"
            aria-label="Search blog posts"
            placeholder="Search notes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <details>
          <summary>
            <SlidersHorizontal size={16} />
            Filter
          </summary>
          <div className="filters">
            <div role="group" aria-label="Topics">
              {categories.map((c) => (
                <button
                  key={c.label}
                  aria-pressed={selectedCategory === c.label}
                  onClick={() => setSelectedCategory(c.label)}
                >
                  {c.label} · {c.count}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Tags">
              {allTags.map(([tag]) => (
                <button
                  key={tag}
                  aria-pressed={selectedTag === tag}
                  onClick={() =>
                    setSelectedTag(selectedTag === tag ? null : tag)
                  }
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        </details>
      </div>
      {isFiltered && (
        <div className="filter-result">
          <span role="status">
            {filteredPosts.length}{' '}
            {filteredPosts.length === 1 ? 'result' : 'results'}
          </span>
          <button onClick={resetFilters}>Clear filters</button>
        </div>
      )}
      {filteredPosts.map((p) => (
        <article key={p.slug}>
          <span>
            {p.featured ? 'Featured · ' : ''}
            {p.category} · {p.readingTimeMinutes} min read
          </span>
          <h2>
            <Link href={'/blog/' + p.slug}>
              {p.title}
              <ArrowUpRight size={19} />
            </Link>
          </h2>
          <p>{p.excerpt}</p>
          {p.equationHtml && (
            <div
              className="formula"
              dangerouslySetInnerHTML={{ __html: p.equationHtml }}
            />
          )}
          <footer>
            <time dateTime={p.publishedAt}>{p.formattedDate}</time>
            {p.tags.map((t) => (
              <button
                key={t}
                aria-pressed={t === selectedTag}
                onClick={() => setSelectedTag(t === selectedTag ? null : t)}
              >
                #{t}
              </button>
            ))}
          </footer>
        </article>
      ))}
    </section>
  );
}
