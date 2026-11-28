import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="row">
      <div className="margin" />
      <div className="col">
        <h1 className="page-title">This page doesn&apos;t exist</h1>
        <p className="lede">It may have moved when the site was rebuilt in November 2026. Try the <Link href="/notes">notes</Link> or <Link href="/projects">projects</Link>.</p>
      </div>
    </div>
  );
}
