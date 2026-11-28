import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProjects, renderMarkdown, formatDate } from '@/lib/content';
import Track from '@/components/Track';
import RagDemo from '@/components/RagDemo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProjects().find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary } : {};
}

const DEMOS: Record<string, React.ComponentType> = { civicrag: RagDemo };

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProjects().find((x) => x.slug === slug);
  if (!p) notFound();
  const html = await renderMarkdown(p.body);
  const Demo = p.demo ? DEMOS[p.slug] : undefined;

  return (
    <article>
      <div className="row article-head">
        <div className="margin" style={{ paddingTop: '4.1rem' }}>
          <span className="status">{p.status}</span>
          {p.started ? <><br /><br />Started {formatDate(p.started)}</> : null}
        </div>
        <div className="col">
          <h1>{p.title}</h1>
          <p className="summary">{p.summary}</p>
          <div className="meta-line" style={{ marginBottom: '2.5rem' }}>
            <Track track={p.track} />
            {p.repo ? <a href={p.repo}>Source on GitHub</a> : null}
          </div>
        </div>
      </div>
      <div className="row">
        <div className="margin">Built with<br />{p.stack.map((s) => <span key={s}>{s}<br /></span>)}</div>
        <div className="col">
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          {Demo ? <Demo /> : null}
        </div>
      </div>
    </article>
  );
}
