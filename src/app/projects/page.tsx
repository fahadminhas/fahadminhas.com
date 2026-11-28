import type { Metadata } from 'next';
import Link from 'next/link';
import { getProjects } from '@/lib/content';
import Track from '@/components/Track';
import type { Track as T } from '@/lib/tracks';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Data engineering, machine learning and AI projects built on public data — what exists now and what is planned.',
};

const PLANNED: { title: string; track: T; text: string }[] = [
  {
    title: 'Legacy-to-Lakehouse',
    track: 'DE',
    text: 'Classic warehouse patterns — staging, a dimensional model, slowly changing dimensions, reconciliation — rebuilt on PySpark and Delta Lake, modelled with dbt and scheduled with Airflow, on a public dataset.',
  },
  {
    title: 'Live streaming pipeline',
    track: 'DE',
    text: 'A public event stream through Kafka and Spark Structured Streaming into Delta tables, with a live dashboard on this site.',
  },
  {
    title: 'Warehouse comparison',
    track: 'DE',
    text: 'The same model on Snowflake and BigQuery, with query performance and cost measured and written up.',
  },
  {
    title: 'Customer churn, end to end',
    track: 'ML',
    text: 'A public churn dataset taken from features to a served model: gradient-boosted trees against baselines, SHAP explanations, MLflow tracking and an interactive what-if page.',
  },
  {
    title: 'A small fine-tuned open model',
    track: 'ML',
    text: 'QLoRA fine-tuning of a small open-weights model on a narrow domain, evaluated against the base model and published on Hugging Face.',
  },
  {
    title: 'Text-to-SQL analyst agent',
    track: 'AI',
    text: 'Plain-English questions answered over the lakehouse warehouse. Generated SQL is executed and scored against a gold question set, and the accuracy is published.',
  },
  {
    title: 'CivicRAG v2',
    track: 'AI',
    text: 'Hybrid keyword and vector retrieval, a reranker, long real documents, and an evaluation harness for retrieval recall and answer faithfulness.',
  },
];

export default function ProjectsPage() {
  const projects = getProjects();
  return (
    <>
      <div className="row">
        <div className="margin" />
        <div className="col">
          <h1 className="page-title">Projects</h1>
          <p className="lede">
            Everything here is built on public or synthetic data, with the code on GitHub. Each project page says what
            works, what doesn&apos;t yet, and what I&apos;d change.
          </p>
        </div>
      </div>

      <ul className="ledger" style={{ marginTop: '2rem' }}>
        {projects.map((p) => (
          <li key={p.slug} className="row">
            <div className="margin"><span className="status">{p.status}</span></div>
            <div className="col">
              <h3><Link href={`/projects/${p.slug}`}>{p.title}</Link></h3>
              <p>{p.summary}</p>
              <div className="meta-line"><Track track={p.track} /><span>{p.stack.slice(0, 3).join(', ')}</span></div>
            </div>
          </li>
        ))}
      </ul>

      <section aria-labelledby="planned-h">
        <div className="row">
          <div className="margin" />
          <div className="col">
            <h2 id="planned-h" className="section-title">Planned</h2>
            <p className="lede" style={{ fontSize: '1.05rem' }}>
              In the order I expect to build them. Each gets its own page and repository when work starts.
            </p>
          </div>
        </div>
        <ol className="ledger">
          {PLANNED.map((p) => (
            <li key={p.title} className="row">
              <div className="margin"><span className="status">planned</span></div>
              <div className="col">
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <div className="meta-line"><Track track={p.track} /></div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
