import type { Metadata } from 'next';
import { getNotes, formatDate } from '@/lib/content';
import NotesList from '@/components/NotesList';

export const metadata: Metadata = {
  title: 'Notes',
  description: 'Chapter-by-chapter notes on Designing Data-Intensive Applications and Hands-On Machine Learning, plus essays.',
};

export default function NotesPage() {
  const notes = getNotes().map(({ body: _body, ...n }) => ({ ...n, updatedLabel: formatDate(n.updated) }));
  return (
    <>
      <div className="row">
        <div className="margin" />
        <div className="col">
          <h1 className="page-title">Notes</h1>
          <p className="lede">
            What I take away from the books I work through, written chapter by chapter so I can find it again.
            Currently: Kleppmann&apos;s <em>Designing Data-Intensive Applications</em> and Géron&apos;s{' '}
            <em>Hands-On Machine Learning</em>.
          </p>
        </div>
      </div>
      <NotesList notes={notes} />
    </>
  );
}
