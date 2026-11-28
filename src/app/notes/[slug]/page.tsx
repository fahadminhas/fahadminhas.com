import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getNotes, renderMarkdown, formatDate } from '@/lib/content';
import Track from '@/components/Track';

export const dynamicParams = false;

export function generateStaticParams() {
  return getNotes().map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const note = getNotes().find((n) => n.slug === slug);
  return note ? { title: note.title, description: note.summary.slice(0, 200) } : {};
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const notes = getNotes();
  const note = notes.find((n) => n.slug === slug);
  if (!note) notFound();

  const html = await renderMarkdown(note.body);
  const series = note.book ? notes.filter((n) => n.book === note.book) : [];
  const i = series.findIndex((n) => n.slug === note.slug);
  const prev = i > 0 ? series[i - 1] : undefined;
  const next = i >= 0 && i < series.length - 1 ? series[i + 1] : undefined;

  return (
    <article>
      <div className="row article-head">
        <div className="margin" style={{ paddingTop: '4.1rem' }}>
          {note.book ? <>{note.book}<br />Chapter {note.chapter}</> : null}
        </div>
        <div className="col">
          <h1>{note.title}</h1>
          <div className="meta-line" style={{ marginBottom: '2.5rem' }}>
            <Track track={note.track} />
            <span>{note.readingMinutes} min read</span>
            <span>Updated {formatDate(note.updated)}</span>
          </div>
        </div>
      </div>
      <div className="row">
        <div className="margin" />
        <div className="col">
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          {(prev || next) && (
            <nav className="series-nav" aria-label="More in this series">
              {prev ? (
                <Link href={`/notes/${prev.slug}`} rel="prev">
                  <small>Previous, ch. {prev.chapter}</small>
                  {prev.title}
                </Link>
              ) : <span />}
              {next ? (
                <Link href={`/notes/${next.slug}`} rel="next" style={{ textAlign: 'right' }}>
                  <small>Next, ch. {next.chapter}</small>
                  {next.title}
                </Link>
              ) : null}
            </nav>
          )}
        </div>
      </div>
    </article>
  );
}
