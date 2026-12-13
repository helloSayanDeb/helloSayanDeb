export type ProjectFilterGroup =
  | 'All'
  | 'Full-Stack Web'
  | 'Systems & Tooling'
  | 'Vision & Quant';

export type ProjectVisualKey =
  | 'lemmata'
  | 'nisl'
  | 'niars'
  | 'arthadvisor'
  | 'gestureBulb'
  | 'bipss'
  | 'iotEda';

export interface ProjectStats {
  label: string;
  value: string;
}

export interface Project {
  id: number;
  title: string;
  version: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  techStack: string[];
  stats: ProjectStats[];
  projectNumber: string;
  demoUrl?: string;
  githubUrl?: string;
  isPrivate?: boolean;
  issueTag?: string;
  category: string;
  filterGroup: Exclude<ProjectFilterGroup, 'All'>;
  visualKey: ProjectVisualKey;
  year: string;
  location: string;
  status: string;
  architectureNote: string;
  featured?: boolean;
  highlights?: string[];
}

export interface BlogTocItem {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export interface BlogCoverImage {
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface BlogAuthor {
  name: string;
  role?: string;
}

export interface BlogPostSummary {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  updatedAt?: string;
  category: string;
  tags: string[];
  readingTimeMinutes: number;
  wordCount: number;
  featured?: boolean;
  draft?: boolean;
  source: 'sanity' | 'local-draft';
  coverImage?: BlogCoverImage;
  author?: BlogAuthor;
  equationPreview?: string;
}

export interface SanitySpan {
  _type: 'span';
  _key?: string;
  text: string;
  marks?: string[];
}

export interface SanityMarkDef {
  _key: string;
  _type: string;
  href?: string;
  [key: string]: unknown;
}

export interface SanityPortableBlock {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: 'bullet' | 'number';
  level?: number;
  children?: SanitySpan[];
  markDefs?: SanityMarkDef[];
  code?: string;
  language?: string;
  filename?: string;
  displayMode?: boolean;
  tone?: 'note' | 'tip' | 'warn' | 'arch';
  title?: string;
  text?: string;
  alt?: string;
  caption?: string;
  asset?: {
    _id?: string;
    url?: string;
    metadata?: {
      dimensions?: {
        width?: number;
        height?: number;
      };
    };
  };
  [key: string]: unknown;
}

export interface BlogPost extends BlogPostSummary {
  markdown?: string;
  portableText?: SanityPortableBlock[];
}

export interface SiteFocusStatus {
  currentlyExploring: string;
  recentlyShipped: string;
  updatedAt?: string;
  source: 'sanity' | 'local';
}
