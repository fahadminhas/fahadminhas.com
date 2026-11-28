import type { Metadata } from 'next';
import { getLog, renderMarkdown, formatDate } from '@/lib/content';
import Track from '@/components/Track';

export const metadata: Metadata = {
  title: 'Log',
  description: 'A short entry for each working day: what I learned, what I built, what broke.',
};

export default async function LogPage() {
  const entries = await Promise.all(getLog().map(async (e) => ({ ...e, html: await renderMarkdown(e.body) })));
  return (
    <>
      <div className="row">
        <div className="margin" />
        <div className="col">
          <h1 className="page-title">Log</h1>
          <p className="lede">A few lines for each working day: what I learned, what I built, and what broke. Newest first.</p>
        </div>
      </div>
      <ol className="ledger" style={{ marginTop: '2rem' }}>
        {entries.map((e) => (
          <li key={e.slug} id={e.slug} className="row">
            <div className="margin"><time dateTime={e.date}>{formatDate(e.date)}</time></div>
            <div className="col">
              <h3>{e.title}</h3>
              <div className="body prose" style={{ fontSize: '1.05rem' }} dangerouslySetInnerHTML={{ __html: e.html }} />
              <div className="meta-line" style={{ marginTop: '0.75rem' }}><Track track={e.track} /></div>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
