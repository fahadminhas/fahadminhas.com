import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';

import type { Track } from './tracks';
export { TRACKS, type Track } from './tracks';

const ROOT = path.join(process.cwd(), 'content');

export interface Note {
  slug: string;
  title: string;
  summary: string;
  track: Track;
  book?: string;
  chapter?: number;
  updated: string;
  draft: boolean;
  readingMinutes: number;
  body: string;
}

export interface Project {
  slug: string;
  title: string;
  summary: string;
  track: Track;
  status: 'planned' | 'in progress' | 'prototype' | 'shipped';
  stack: string[];
  repo?: string;
  demo?: boolean;
  started?: string;
  body: string;
}

export interface LogEntry {
  slug: string;
  date: string;
  title: string;
  track: Track;
  body: string;
}

function toISO(v: unknown): string {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v ?? '');
}

function readDir(dir: string) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = fs.readFileSync(path.join(full, f), 'utf8');
      const { data, content } = matter(raw);
      return { slug: f.replace(/\.md$/, ''), data, content };
    });
}

export async function renderMarkdown(md: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeStringify)
    .process(md);
  return String(file)
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');
}

const showDrafts = process.env.SHOW_DRAFTS === '1';

export function getNotes(): Note[] {
  return readDir('notes')
    .map(({ slug, data, content }) => ({
      slug,
      title: data.title,
      summary: data.summary ?? '',
      track: data.track as Track,
      book: data.book,
      chapter: data.chapter,
      updated: toISO(data.updated),
      draft: Boolean(data.draft),
      readingMinutes: Math.max(1, Math.round(content.split(/\s+/).length / 230)),
      body: content,
    }))
    .filter((n) => showDrafts || !n.draft)
    .sort((a, b) => {
      if (a.book && b.book && a.book === b.book) return (a.chapter ?? 0) - (b.chapter ?? 0);
      return b.updated.localeCompare(a.updated);
    });
}

export function getProjects(): Project[] {
  const order = { shipped: 0, 'in progress': 1, prototype: 2, planned: 3 };
  return readDir('projects')
    .map(({ slug, data, content }) => ({
      slug,
      title: data.title,
      summary: data.summary ?? '',
      track: data.track as Track,
      status: data.status,
      stack: data.stack ?? [],
      repo: data.repo,
      demo: Boolean(data.demo),
      started: data.started ? toISO(data.started) : undefined,
      body: content,
    }))
    .sort((a, b) => order[a.status as keyof typeof order] - order[b.status as keyof typeof order]);
}

export function getLog(): LogEntry[] {
  return readDir('log')
    .map(({ slug, data, content }) => ({
      slug,
      date: toISO(data.date),
      title: data.title,
      track: data.track as Track,
      body: content,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
