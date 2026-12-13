import React from 'react';
import {
  PortableText,
  type PortableTextComponents,
  type PortableTextProps,
} from '@portabletext/react';
import GithubSlugger from 'github-slugger';
import hljs from 'highlight.js';
import katex from 'katex';
import type { BlogTocItem, SanityPortableBlock } from '@/types';
import { CodeBlock } from '@/components/blog/CodeBlock';

const PLAIN_TEXT_LANGS = new Set(['text', 'txt', 'plaintext', 'plain', 'none']);

function isSafeHref(href: string): boolean {
  const trimmed = href.trim().toLowerCase();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.startsWith('data:')
  ) {
    return false;
  }
  return true;
}

function renderInlineMathText(text: string): React.ReactNode {
  if (!text.includes('$')) return text;

  const parts: React.ReactNode[] = [];
  const regex = /\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const expr = match[1].trim();
    const html = katex.renderToString(expr, {
      displayMode: false,
      throwOnError: false,
      strict: false,
    });
    parts.push(
      <span
        key={`math-${keyIdx++}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

function withInlineMath(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child === 'string') {
      return renderInlineMathText(child);
    }
    if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
      if (child.type === 'code' || child.type === 'pre') {
        return child;
      }
      if (child.props?.children !== undefined) {
        return React.cloneElement(child, {
          children: withInlineMath(child.props.children),
        });
      }
    }
    return child;
  });
}

export function renderPortableTextArticle(blocks: SanityPortableBlock[]): {
  content: React.ReactNode;
  toc: BlogTocItem[];
} {
  const toc: BlogTocItem[] = [];
  const slugByKey = new Map<string, string>();
  const slugger = new GithubSlugger();

  blocks.forEach((block, idx) => {
    if (
      block._type === 'block' &&
      (block.style === 'h2' || block.style === 'h3' || block.style === 'h4')
    ) {
      const text = (block.children || [])
        .map((span) => span.text || '')
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
      if (!text) return;

      const id = slugger.slug(text);
      const level = Number(block.style.slice(1)) as 2 | 3 | 4;
      const key = block._key || `idx-${idx}`;
      slugByKey.set(key, id);
      toc.push({ id, text, level });
    }
  });

  const renderHeading = (
    Tag: 'h2' | 'h3' | 'h4',
    value: SanityPortableBlock,
    children: React.ReactNode
  ) => {
    const id = value._key ? slugByKey.get(value._key) : undefined;
    const text = (value.children || []).map((s) => s.text || '').join('');
    return (
      <Tag id={id}>
        {children}
        {id && (
          <a
            href={`#${id}`}
            className="sd-heading-anchor"
            aria-label={`Link to ${text}`}
          >
            #
          </a>
        )}
      </Tag>
    );
  };

  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => <p>{withInlineMath(children)}</p>,
      h1: ({ children }) => <h2>{withInlineMath(children)}</h2>,
      h2: ({ value, children }) =>
        renderHeading('h2', value as unknown as SanityPortableBlock, children),
      h3: ({ value, children }) =>
        renderHeading('h3', value as unknown as SanityPortableBlock, children),
      h4: ({ value, children }) =>
        renderHeading('h4', value as unknown as SanityPortableBlock, children),
      blockquote: ({ children }) => (
        <blockquote>{withInlineMath(children)}</blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => <ul>{children}</ul>,
      number: ({ children }) => <ol>{children}</ol>,
    },
    listItem: {
      bullet: ({ children }) => <li>{withInlineMath(children)}</li>,
      number: ({ children }) => <li>{withInlineMath(children)}</li>,
    },
    marks: {
      code: ({ children }) => <code>{children}</code>,
      strong: ({ children }) => <strong>{withInlineMath(children)}</strong>,
      em: ({ children }) => <em>{withInlineMath(children)}</em>,
      link: ({ value, children }) => {
        const rawHref = (value as { href?: string })?.href || '#';
        const href = isSafeHref(rawHref) ? rawHref : '#';
        const isExternal =
          href.startsWith('http://') || href.startsWith('https://');
        return isExternal ? (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ) : (
          <a href={href}>{children}</a>
        );
      },
    },
    types: {
      code: ({ value }) => {
        const v = value as {
          code?: string;
          language?: string;
          filename?: string;
        };
        const raw = v.code || '';
        const lang = (v.language || 'text').trim() || 'text';
        const isPlain = PLAIN_TEXT_LANGS.has(lang.toLowerCase());

        if (isPlain) {
          return (
            <CodeBlock language={lang} filename={v.filename} rawCode={raw}>
              <code className="language-text">{raw}</code>
            </CodeBlock>
          );
        }

        const highlighted = hljs.getLanguage(lang)
          ? hljs.highlight(raw, { language: lang }).value
          : null;

        return (
          <CodeBlock language={lang} filename={v.filename} rawCode={raw}>
            {highlighted !== null ? (
              <code
                className={`hljs language-${lang}`}
                dangerouslySetInnerHTML={{ __html: highlighted }}
              />
            ) : (
              <code className={`language-${lang}`}>{raw}</code>
            )}
          </CodeBlock>
        );
      },
      latex: ({ value }) => {
        const v = value as { code?: string; displayMode?: boolean };
        const isDisplay = v.displayMode !== false;
        const html = katex.renderToString(v.code || '', {
          displayMode: isDisplay,
          throwOnError: false,
          strict: false,
        });
        return (
          <div
            className={isDisplay ? 'sd-katex-wrap' : undefined}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      },
      callout: ({ value }) => {
        const v = value as {
          tone?: 'note' | 'arch' | 'tip' | 'warn';
          title?: string;
          text?: string;
        };
        const tone = v.tone || 'note';
        const label = v.title || tone.toUpperCase();
        return (
          <aside className={`sd-callout sd-callout-${tone}`}>
            <p className="sd-callout-title">{label}</p>
            {v.text && <p>{renderInlineMathText(v.text)}</p>}
          </aside>
        );
      },
      image: ({ value }) => {
        const v = value as SanityPortableBlock;
        const url = v.asset?.url;
        if (!url || !isSafeHref(url)) return null;
        return (
          <figure className="sd-prose-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={v.alt || ''} loading="lazy" />
            {v.caption && <figcaption>{v.caption}</figcaption>}
          </figure>
        );
      },
    },
  };

  return {
    content: (
      <PortableText
        value={blocks as unknown as PortableTextProps['value']}
        components={components}
      />
    ),
    toc,
  };
}
