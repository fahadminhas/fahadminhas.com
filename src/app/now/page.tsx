import type { Metadata } from 'next';
import { NOW } from '@/lib/now';
import { formatDate } from '@/lib/content';

export const metadata: Metadata = { title: 'Now', description: 'What I am working on and learning at the moment.' };

export default function NowPage() {
  return (
    <>
      <div className="row">
        <div className="margin" />
        <div className="col">
          <h1 className="page-title">Now</h1>
          <p className="lede">What I&apos;m focused on at the moment. Updated {formatDate(NOW.updated)}.</p>
        </div>
      </div>
      <ul className="ledger" style={{ marginTop: '2rem' }}>
        {NOW.items.map((i) => (
          <li key={i.heading} className="row">
            <div className="margin">{i.heading}</div>
            <div className="col"><p style={{ marginTop: 0 }}>{i.text}</p></div>
          </li>
        ))}
      </ul>
    </>
  );
}
