import React from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import GithubSlugger from 'github-slugger';
import type { BlogTocItem } from '@/types';
import { CodeBlock } from '@/components/blog/CodeBlock';

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

interface MdastCodeNode {
  type: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  data?: {
    hProperties?: Record<string, unknown>;
  };
  children?: MdastCodeNode[];
}

function walkMdast(node: MdastCodeNode, fn: (n: MdastCodeNode) => void) {
  fn(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walkMdast(child, fn);
    }
  }
}

function walkHast(
  node: HastNode,
  fn: (n: HastNode, parent?: HastNode) => void,
  parent?: HastNode
) {
  fn(node, parent);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      walkHast(child, fn, node);
    }
  }
}

function extractFilenameFromMeta(meta?: string | null): string | undefined {
  if (!meta) return undefined;
  const match = meta.match(/(?:title|file|filename)=["']([^"']+)["']/i);
  return match ? match[1].trim() : undefined;
}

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

function remarkCodeMetaPlugin() {
  return (tree: MdastCodeNode) => {
    walkMdast(tree, (node) => {
      if (node.type !== 'code') return;
      const lang = node.lang?.trim() || 'text';
      const filename = extractFilenameFromMeta(node.meta);
      const existingClasses = Array.isArray(node.data?.hProperties?.className)
        ? (node.data?.hProperties?.className as string[])
        : [];
      node.data = node.data || {};
      node.data.hProperties = {
        ...(node.data.hProperties || {}),
        ...(node.lang?.trim() ? {} : { className: [...existingClasses, 'language-text'] }),
        'data-lang': lang,
        ...(filename ? { 'data-filename': filename } : {}),
        'data-raw': node.value || '',
      };
    });
  };
}

function extractPlainText(node: HastNode): string {
  if (node.type === 'text') return node.value || '';
  if (!Array.isArray(node.children)) return '';
  return node.children.map(extractPlainText).join('');
}

function rehypeHeadingTocPlugin(toc: BlogTocItem[]) {
  return () => (tree: HastNode) => {
    const slugger = new GithubSlugger();
    walkHast(tree, (node) => {
      if (
        node.type !== 'element' ||
        (node.tagName !== 'h2' && node.tagName !== 'h3' && node.tagName !== 'h4')
      ) {
        return;
      }

      const level = Number(node.tagName.slice(1)) as 2 | 3 | 4;
      const rawText = extractPlainText(node).replace(/\s+/g, ' ').trim();
      if (!rawText) return;

      const id = slugger.slug(rawText);
      node.properties = node.properties || {};
      node.properties.id = id;

      toc.push({ id, text: rawText, level });

      node.children = node.children || [];
      node.children.push({
        type: 'element',
        tagName: 'a',
        properties: {
          href: `#${id}`,
          className: ['sd-heading-anchor'],
          'aria-label': `Link to ${rawText}`,
        },
        children: [{ type: 'text', value: '#' }],
      });
    });
  };
}

const CALLOUT_MAP: Record<string, { tone: string; label: string }> = {
  NOTE: { tone: 'note', label: 'NOTE' },
  ARCH: { tone: 'arch', label: 'ARCHITECTURE' },
  TIP: { tone: 'tip', label: 'TIP' },
  WARN: { tone: 'warn', label: 'WARNING' },
  WARNING: { tone: 'warn', label: 'WARNING' },
};

function rehypeCalloutPlugin() {
  return (tree: HastNode) => {
    walkHast(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'blockquote') return;
      if (!Array.isArray(node.children)) return;

      const firstParagraph = node.children.find(
        (c) => c.type === 'element' && c.tagName === 'p'
      );
      if (!firstParagraph || !Array.isArray(firstParagraph.children)) return;

      const firstText = firstParagraph.children[0];
      if (!firstText || firstText.type !== 'text' || !firstText.value) return;

      const match = firstText.value.match(/^\[!(NOTE|ARCH|TIP|WARN|WARNING)\]\s*/i);
      if (!match) return;

      const key = match[1].toUpperCase();
      const meta = CALLOUT_MAP[key] || { tone: 'note', label: 'NOTE' };

      firstText.value = firstText.value.slice(match[0].length);
      if (!firstText.value && firstParagraph.children.length === 1) {
        node.children = node.children.filter((c) => c !== firstParagraph);
      }

      node.tagName = 'aside';
      node.properties = {
        ...(node.properties || {}),
        className: ['sd-callout', `sd-callout-${meta.tone}`],
      };

      node.children.unshift({
        type: 'element',
        tagName: 'p',
        properties: { className: ['sd-callout-title'] },
        children: [{ type: 'text', value: meta.label }],
      });
    });
  };
}

function rehypePreCodeMetaPlugin() {
  return (tree: HastNode) => {
    walkHast(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'pre') return;
      const codeChild = node.children?.find(
        (c) => c.type === 'element' && c.tagName === 'code'
      );
      if (!codeChild || !codeChild.properties) return;

      const props = codeChild.properties;
      const raw = (props['data-raw'] ?? props.dataRaw) as string | undefined;
      const lang = (props['data-lang'] ?? props.dataLang) as string | undefined;
      const filename = (props['data-filename'] ?? props.dataFilename) as
        | string
        | undefined;

      node.properties = node.properties || {};
      if (raw !== undefined) {
        node.properties['data-raw'] = raw;
        delete props['data-raw'];
        delete props.dataRaw;
      }
      if (lang !== undefined) {
        node.properties['data-lang'] = lang;
        delete props['data-lang'];
        delete props.dataLang;
      }
      if (filename !== undefined) {
        node.properties['data-filename'] = filename;
        delete props['data-filename'];
        delete props.dataFilename;
      }
    });
  };
}

export async function renderMarkdownArticle(markdown: string): Promise<{
  content: React.ReactNode;
  toc: BlogTocItem[];
}> {
  const toc: BlogTocItem[] = [];

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkCodeMetaPlugin)
    .use(remarkRehype)
    .use(rehypeCalloutPlugin)
    .use(rehypeHeadingTocPlugin(toc))
    .use(rehypePreCodeMetaPlugin)
    .use(rehypeKatex, { strict: false, throwOnError: false })
    .use(rehypeHighlight, {
      detect: false,
      plainText: ['text', 'txt', 'plaintext', 'plain'],
      ignoreMissing: true,
    });

  const mdast = processor.parse(markdown);
  const hast = await processor.run(mdast);

  const content = toJsxRuntime(hast as never, {
    Fragment,
    jsx: jsx as never,
    jsxs: jsxs as never,
    components: {
      pre(props: Record<string, unknown> & { children?: React.ReactNode }) {
        const language =
          typeof props['data-lang'] === 'string' ? props['data-lang'] : 'text';
        const filename =
          typeof props['data-filename'] === 'string'
            ? props['data-filename']
            : undefined;
        const rawCode =
          typeof props['data-raw'] === 'string' ? props['data-raw'] : undefined;

        return (
          <CodeBlock language={language} filename={filename} rawCode={rawCode}>
            {props.children}
          </CodeBlock>
        );
      },
      table(props: React.TableHTMLAttributes<HTMLTableElement>) {
        return (
          <div className="sd-table-wrap">
            <table {...props} />
          </div>
        );
      },
      a(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
        const rawHref = props.href || '';
        const href = isSafeHref(rawHref) ? rawHref : '#';
        const isExternal =
          href.startsWith('http://') || href.startsWith('https://');
        if (isExternal) {
          return (
            <a {...props} href={href} target="_blank" rel="noopener noreferrer">
              {props.children}
            </a>
          );
        }
        return (
          <a {...props} href={href}>
            {props.children}
          </a>
        );
      },
    },
  });

  return { content, toc };
}
