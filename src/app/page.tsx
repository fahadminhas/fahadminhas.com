import Link from 'next/link';
import { getLog, getNotes, getProjects, formatDate } from '@/lib/content';
import Track from '@/components/Track';
import { NOW } from '@/lib/now';

export default function Home() {
  const log = getLog().slice(0, 4);
  const notes = getNotes();
  const latestNotes = [...notes].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 4);
  const projects = getProjects().slice(0, 3);

  return (
    <>
      <section className="hero">
        <h1 className="hero-statement">
          Nine years of data warehouses. Now machine learning and AI, one working day at a time.
        </h1>
        <p>
          I&apos;m Fahad, a data and AI engineer. I&apos;ve spent my career designing enterprise data warehouses and, more
          recently, building retrieval-augmented generation systems. This site is where I learn in public: notes on
          what I&apos;m reading, projects I build on public data, and a log of each working day.
        </p>
        <div className="now-line">
          <strong>Now:</strong> {NOW.focus}. <Link href="/now">What I&apos;m working on</Link>
        </div>
      </section>

      <section aria-labelledby="log-h">
        <div className="row">
          <div className="margin" aria-hidden="true" />
          <div className="col">
            <h2 id="log-h" className="section-title">Latest from the log</h2>
          </div>
        </div>
        <ol className="ledger">
          {log.map((e) => (
            <li key={e.slug} className="row">
              <div className="margin"><time dateTime={e.date}>{formatDate(e.date)}</time></div>
              <div className="col">
                <h3><Link href={`/log#${e.slug}`}>{e.title}</Link></h3>
                <div className="meta-line"><Track track={e.track} /></div>
              </div>
            </li>
          ))}
        </ol>
        <div className="row"><div className="margin" /><p className="col"><Link href="/log">Full log</Link></p></div>
      </section>

      <section aria-labelledby="projects-h">
        <div className="row">
          <div className="margin" aria-hidden="true" />
          <div className="col"><h2 id="projects-h" className="section-title">Projects</h2></div>
        </div>
        <ul className="ledger">
          {projects.map((p) => (
            <li key={p.slug} className="row">
              <div className="margin"><span className="status">{p.status}</span></div>
              <div className="col">
                <h3><Link href={`/projects/${p.slug}`}>{p.title}</Link></h3>
                <p>{p.summary}</p>
                <div className="meta-line"><Track track={p.track} /></div>
              </div>
            </li>
          ))}
        </ul>
        <div className="row"><div className="margin" /><p className="col"><Link href="/projects">All projects and what&apos;s planned</Link></p></div>
      </section>

      <section aria-labelledby="notes-h">
        <div className="row">
          <div className="margin" aria-hidden="true" />
          <div className="col"><h2 id="notes-h" className="section-title">Notes</h2></div>
        </div>
        <ul className="ledger">
          {latestNotes.map((n) => (
            <li key={n.slug} className="row">
              <div className="margin">{n.book ? `${n.book === 'Designing Data-Intensive Applications' ? 'DDIA' : 'HOML'} ch. ${n.chapter}` : formatDate(n.updated)}</div>
              <div className="col">
                <h3><Link href={`/notes/${n.slug}`}>{n.title}</Link></h3>
                <div className="meta-line"><Track track={n.track} /><span>{n.readingMinutes} min read</span></div>
              </div>
            </li>
          ))}
        </ul>
        <div className="row"><div className="margin" /><p className="col"><Link href="/notes">All {notes.length} notes</Link></p></div>
      </section>
    </>
  );
}
