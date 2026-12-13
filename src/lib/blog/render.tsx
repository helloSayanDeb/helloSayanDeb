import React from 'react';
import type { BlogPost, BlogTocItem } from '@/types';
import { renderMarkdownArticle } from './markdown';
import { renderPortableTextArticle } from './portable-text';

export async function renderBlogPostContent(post: BlogPost): Promise<{
  content: React.ReactNode;
  toc: BlogTocItem[];
}> {
  if (Array.isArray(post.portableText) && post.portableText.length > 0) {
    return renderPortableTextArticle(post.portableText);
  }
  if (post.markdown && post.markdown.trim().length > 0) {
    return renderMarkdownArticle(post.markdown);
  }
  return {
    content: (
      <p className="sd-lead">
        {post.excerpt || 'This note has no body content yet.'}
      </p>
    ),
    toc: [],
  };
}
