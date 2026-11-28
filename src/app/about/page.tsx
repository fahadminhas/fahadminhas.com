import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'About', description: 'Fahad Minhas — data and AI engineer.' };

export default function AboutPage() {
  return (
    <>
      <div className="row">
        <div className="margin" />
        <div className="col">
          <h1 className="page-title">About</h1>
        </div>
      </div>
      <div className="row">
        <div className="margin" />
        <div className="col prose">
          <p>
            I&apos;m Fahad Minhas, a data and AI engineer with about nine years of experience, most of it in enterprise
            data warehousing: modelling, ETL, and keeping large reporting systems correct and on time.
          </p>
          <p>
            I started as a consultant at IBM, moved through Tech Mahindra as a vendor consultant, and joined Vodafone
            Qatar directly, where I work as a Data &amp; AI Engineer. Over the last two years my work has shifted towards
            retrieval-augmented generation and LLM systems built on top of the data I used to only model.
          </p>
          <p>
            This site is how I&apos;m closing the gap between where I am and where I want to be: strong across data
            engineering, machine learning and AI engineering. I learn one thing at a time, build something with it on
            public data, and write down what I found. The <Link href="/log">log</Link> shows the daily progress; the{' '}
            <Link href="/projects">projects</Link> and <Link href="/notes">notes</Link> are what it adds up to.
          </p>
          <p>
            Nothing here uses my employer&apos;s data, code or use cases. Everything is built independently on public or
            synthetic data.
          </p>
          <h2>Contact</h2>
          <p>
            The best way to reach me is on <a href="https://www.linkedin.com/in/fahadminhas/">LinkedIn</a>. Code is on{' '}
            <a href="https://github.com/fahadminhas">GitHub</a>.
          </p>
        </div>
      </div>
    </>
  );
}
