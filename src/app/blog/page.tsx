import React from 'react';
import type { Metadata } from 'next';
import 'katex/dist/katex.min.css';
import { getAllPosts } from '@/lib/blog/repository';
import { formatPostDate, renderInlineKatexHtml } from '@/lib/blog/format';
import { SiteShell } from '@/components/SiteShell';
import {
  BlogIndexClient,
  type BlogCardItem,
} from '@/components/blog/BlogIndexClient';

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

  return (
    <SiteShell>
      <h1>Engineering notes</h1>
      <BlogIndexClient posts={cardItems} />
    </SiteShell>
  );
}
