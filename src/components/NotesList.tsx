'use client';

import Link from 'next/link';
import { useState } from 'react';
import { TRACKS, type Track } from '@/lib/tracks';

export interface NoteRow {
  slug: string;
  title: string;
  summary: string;
  track: Track;
  book?: string;
  chapter?: number;
  readingMinutes: number;
  updatedLabel: string;
}

const BOOK_SHORT: Record<string, string> = {
  'Designing Data-Intensive Applications': 'DDIA',
  'Hands-On Machine Learning': 'HOML',
};

export default function NotesList({ notes }: { notes: NoteRow[] }) {
  const tracks = Array.from(new Set(notes.map((n) => n.track)));
  const [active, setActive] = useState<Track | 'all'>('all');
  const shown = active === 'all' ? notes : notes.filter((n) => n.track === active);

  const groups = new Map<string, NoteRow[]>();
  for (const n of shown) {
    const key = n.book ?? 'Essays';
    groups.set(key, [...(groups.get(key) ?? []), n]);
  }

  return (
    <>
      <div className="row">
        <div className="margin" />
        <div className="col">
          <div className="filters" role="group" aria-label="Filter notes by track">
            <button type="button" aria-pressed={active === 'all'} onClick={() => setActive('all')}>
              All ({notes.length})
            </button>
            {tracks.map((t) => (
              <button key={t} type="button" aria-pressed={active === t} onClick={() => setActive(t)}>
                {TRACKS[t]} ({notes.filter((n) => n.track === t).length})
              </button>
            ))}
          </div>
        </div>
      </div>
      {[...groups.entries()].map(([group, rows]) => (
        <section key={group} aria-label={group} style={{ marginTop: '1.5rem' }}>
          <div className="row">
            <div className="margin" />
            <h2 className="col group-title">{group}</h2>
          </div>
          <ul className="ledger">
            {rows.map((n) => (
              <li key={n.slug} className="row">
                <div className="margin">
                  {n.book ? `${BOOK_SHORT[n.book] ?? n.book} ch. ${n.chapter}` : n.updatedLabel}
                </div>
                <div className="col">
                  <h3><Link href={`/notes/${n.slug}`}>{n.title}</Link></h3>
                  <div className="meta-line">
                    <span className="track" data-track={n.track}>{TRACKS[n.track]}</span>
                    <span>{n.readingMinutes} min read</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
