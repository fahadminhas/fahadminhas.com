'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh1DataSystemsTradeoffs() {
    const { audience } = useAudience();
    const accentColor = '#a855f7'; // purple for Data & Systems

    const buildingBlocks = [
        { name: 'Databases', purpose: 'Store data so it can be retrieved later', examples: 'PostgreSQL, MySQL, MongoDB, DynamoDB' },
        { name: 'Caches', purpose: 'Remember expensive results to speed up reads', examples: 'Redis, Memcached, CDN edge caches' },
        { name: 'Search Indexes', purpose: 'Filter and search data by keyword or attribute', examples: 'Elasticsearch, Solr, Typesense' },
        { name: 'Stream Processing', purpose: 'Handle events and data changes as they occur', examples: 'Kafka, Kinesis, Flink, Pub/Sub' },
        { name: 'Batch Processing', purpose: 'Periodically crunch large amounts of accumulated data', examples: 'Spark, Hadoop MapReduce, dbt' },
    ];

    const oltpVsOlap = [
        { property: 'Main read pattern', oltp: 'Point queries — fetch individual records by key', olap: 'Aggregate over millions of records (sum, count, avg)' },
        { property: 'Main write pattern', oltp: 'Create / update / delete individual records', olap: 'Bulk import (ETL) or event stream ingestion' },
        { property: 'Human user example', oltp: 'End user of a web or mobile application', olap: 'Internal analyst running reports for management' },
        { property: 'Machine use example', oltp: 'Checking if an action is authorised', olap: 'Detecting fraud or abuse patterns' },
        { property: 'Type of queries', oltp: 'Fixed set — predefined by application code', olap: 'Analyst can write arbitrary SQL at runtime' },
        { property: 'Data represents', oltp: 'Latest state at a point in time', olap: 'History of events that happened over time' },
        { property: 'Dataset size', oltp: 'Gigabytes to terabytes', olap: 'Terabytes to petabytes' },
    ];

    const cloudProsCons = [
        {
            side: 'For Cloud',
            color: accentColor,
            points: [
                'No upfront hardware cost — pay for what you use',
                'Elastic scaling: up during peak, down during idle',
                'Provider gains operational expertise from serving many customers',
                'Ideal for variable workloads (e.g. analytics queries with bursty compute)',
                'Faster to adopt unfamiliar systems — vendor handles operations',
            ],
        },
        {
            side: 'For Self-Hosting',
            color: '#f59e0b',
            points: [
                'Cheaper for predictable, stable workloads at scale',
                'Full control: tune, patch, and customise the system',
                'No vendor lock-in — switch freely between versions',
                'Access to server logs, OS metrics, full observability',
                'Required for latency-critical or compliance-sensitive workloads',
            ],
        },
    ];

    const systemExamples = [
        { category: 'Operational / OLTP', selfHosted: 'MySQL, PostgreSQL, MongoDB', cloudNative: 'AWS Aurora, Azure SQL DB Hyperscale, Google Cloud Spanner' },
        { category: 'Analytical / OLAP', selfHosted: 'Teradata, ClickHouse, Spark', cloudNative: 'Snowflake, Google BigQuery, Azure Synapse Analytics' },
    ];

    const mentalModels = [
        { num: '01', title: 'There are no solutions, only trade-offs', body: 'Every data system design decision involves giving something up. Consistency costs availability; cloud convenience costs control; analytics performance costs storage overhead. The job is choosing the best available trade-off for your context.' },
        { num: '02', title: 'Operational and analytical systems have opposite access patterns', body: 'OLTP systems serve individual records by key at low latency to end users. OLAP systems scan millions of records to aggregate statistics for analysts. Optimising one workload actively harms the other — that\'s why we separate them.' },
        { num: '03', title: 'The data warehouse exists because of data silos and schema mismatch', body: 'Operational databases are normalised for write performance; analytics queries need denormalised, aggregated, history-preserving schemas. ETL bridges the gap by extracting, transforming, and loading operational data into a warehouse optimised for OLAP.' },
        { num: '04', title: 'Data lake = warehouse without forced schema', body: 'A data warehouse imposes a relational model. A data lake stores raw files in any format (Avro, Parquet, JSON, images, sensor readings). It trades queryability for flexibility and cost — object storage is cheap; Parquet files can be read by Spark, pandas, or BigQuery alike.' },
        { num: '05', title: 'System of record vs derived data is the cleanest architectural lens', body: 'The system of record holds the canonical truth, written once, normalised. Everything else — indexes, caches, materialized views, the data warehouse, the ML model — is derived. If derived data is lost, it can be rebuilt from the source of truth. This distinction clarifies where to put writes and what can be regenerated.' },
        { num: '06', title: 'Cloud-native ≠ self-hosted in the cloud', body: 'Running MySQL on an EC2 instance is self-hosted on cloud infrastructure. A cloud-native system (like Snowflake or Aurora Serverless) is designed from scratch to exploit disaggregated storage (S3), managed networking, and multi-tenant scheduling. The difference shows up in elasticity, failure recovery, and cost efficiency at scale.' },
        { num: '07', title: 'Separation of storage and compute enables elastic analytics', body: 'In traditional systems, the database server owns its disk. Cloud-native analytics separate these: compute clusters (Redshift, BigQuery, Snowflake) query data that lives in object storage. Scale compute independently of storage; pay for query time, not idle disk. The cost is network I/O — but fast networks make this tractable.' },
        { num: '08', title: 'Specialisation is the trend — general-purpose systems lose at scale', body: 'A single database can handle small data volumes comfortably. As workloads grow, specialised systems — columnar stores for analytics, LSM-tree databases for high write throughput, time-series databases for sensor data — outperform general-purpose solutions. Knowing when to specialise is a core data systems skill.' },
    ];

    return (
        <div>
            {/* ── Hero ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingBottom: '3rem' }}>
                <div className="container">
                    <Link
                        href="/knowledge"
                        style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textDecoration: 'none', display: 'inline-block', marginBottom: '1.5rem' }}
                    >
                        ← Back to Knowledge Hub
                    </Link>

                    {/* Badges */}
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
                        <span style={{ background: `${accentColor}20`, color: accentColor, padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, border: `1px solid ${accentColor}40` }}>
                            DDIA · Ch.1
                        </span>
                        <span style={{ background: '#f59e0b20', color: '#f59e0b', padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, border: '1px solid #f59e0b40' }}>
                            Data & Systems
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>April 2026</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>·</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>16 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Trade-offs in Data Systems Architecture
                    </h1>

                    {/* Lead paragraph */}
                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Modern applications don't run on a single database — they combine databases, caches, message queues, and search indexes, each optimised for different jobs. The first chapter of <em>Designing Data-Intensive Applications</em> (2nd ed.) maps the territory: what makes an application "data-intensive," why the same data often needs to live in two completely different systems at once, and how to think about the fundamental choice every engineering team faces — cloud versus self-hosting.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Chapter 1 of DDIA 2nd ed. establishes the conceptual foundations for the rest of the book: the data-intensive vs compute-intensive distinction, the standard backend building blocks (databases, caches, search indexes, stream and batch processing), the OLTP/OLAP divide and its resolution through ETL into data warehouses, the evolution from data warehouses to data lakes, the system of record vs derived data framing, and the cloud vs self-hosting trade-off spectrum including cloud-native architectures and compute/storage disaggregation.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                The chapter frames data-intensive systems as compositions of specialised building blocks glued by application code. Core duality: OLTP (low-latency point queries, GB–TB, serves end users) vs OLAP (high-throughput scans, TB–PB, serves analysts). ETL pipeline: operational DB → extract → transform → load → data warehouse. Data lake: raw files in object storage (Avro/Parquet), no imposed schema, "sushi principle." System of record = normalised source of truth; derived data = indexes/caches/warehouses/models that can be regenerated. Cloud-native = disaggregated storage (S3) + compute (ephemeral instances) + multi-tenancy; self-hosted IaaS ≠ cloud-native.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. Data-Intensive Applications */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            What Makes an Application Data-Intensive?
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Some applications are limited by raw computing power — running a physics simulation, training a neural network. Those are "compute-intensive." But most modern applications are limited by a different set of challenges: how much data they store, how fast it changes, and how to keep it consistent while hundreds of thousands of users are simultaneously reading and writing. We call those "data-intensive." Your Twitter feed, your bank account, a supermarket checkout — all data-intensive.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                A <strong style={{ color: 'var(--text-primary)' }}>data-intensive</strong> application is one where data management — storing it, querying it, maintaining consistency under concurrent access and failure — is the primary engineering challenge. Contrast with <strong style={{ color: 'var(--text-primary)' }}>compute-intensive</strong> systems, where the bottleneck is parallelising large computations. As distributed cloud infrastructure has become accessible to startups, data-intensive challenges that once only large enterprises faced are now common at every scale.
                            </p>
                        )}

                        {/* Building blocks */}
                        <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '2rem', marginBottom: '1rem' }}>
                            The Standard Building Blocks
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.25rem' }}>
                            Most data-intensive applications are assembled from the same set of components. Understanding each component's purpose — and its limits — is what allows you to choose and combine them well.
                        </p>
                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2.5rem' }}>
                            {buildingBlocks.map((b) => (
                                <div key={b.name} className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', borderColor: `${accentColor}22` }}>
                                    <span style={{ fontFamily: 'var(--font-display)', color: accentColor, fontSize: '0.85rem', fontWeight: 700, minWidth: '7.5rem', paddingTop: '0.1rem' }}>{b.name}</span>
                                    <div>
                                        <p style={{ margin: '0 0 0.2rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{b.purpose}</p>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>e.g. {b.examples}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 2. OLTP vs OLAP */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Operational vs Analytical Systems: OLTP and OLAP
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Your application's database and your company's analytics database look superficially similar — both store data, both answer queries. But they have nearly opposite needs. An operational system (OLTP) serves live user requests: "fetch this customer's order" must return in milliseconds. An analytical system (OLAP) answers management questions: "what were total sales in Q3 by region?" — a query that might scan hundreds of millions of rows. The access patterns, data models, and performance optimisations for these two jobs are so different that organisations eventually split them into separate systems.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Online Transaction Processing (OLTP) optimises for low-latency point queries and small writes — the access pattern of live user-facing services. Online Analytic Processing (OLAP) optimises for high-throughput scans with aggregation — the access pattern of business intelligence. The same SQL database can run both workloads at small scale, but as data volume and query complexity grow, the optimisations required are fundamentally incompatible: row-oriented storage and B-tree indexes serve OLTP; columnar storage and vectorised execution serve OLAP.
                            </p>
                        )}

                        {/* OLTP vs OLAP table */}
                        <div style={{ marginBottom: '2rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.87rem' }}>
                                <thead>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: 'var(--text-muted)', fontWeight: 600, fontFamily: 'var(--font-display)', width: '28%' }}>Property</th>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: accentColor, fontWeight: 600, fontFamily: 'var(--font-display)', width: '36%' }}>Operational (OLTP)</th>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: '#f59e0b', fontWeight: 600, fontFamily: 'var(--font-display)', width: '36%' }}>Analytical (OLAP)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {oltpVsOlap.map((row, i) => (
                                        <tr key={row.property} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}05` }}>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.82rem', borderBottom: '1px solid var(--border-subtle)' }}>{row.property}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.oltp}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.olap}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Product analytics callout */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.3rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Product Analytics / Real-Time Analytics</p>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                A third category sits between OLTP and OLAP: product analytics (also called real-time analytics). Systems like Pinot, Druid, and ClickHouse ingest data in real time and serve aggregate queries at low latency — enabling user-facing features like live dashboards, personalisation, and fraud scoring. Unlike traditional OLAP systems (which batch-ingest and optimise for throughput), these systems trade some throughput for sub-second query latency.
                            </p>
                        </div>

                        {/* 3. Data Warehousing */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            The Data Warehouse & ETL Pipeline
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                A large enterprise might have dozens of separate operational systems — one for e-commerce, one for inventory, one for logistics. Analysts need to query all of them together, but hitting those live databases would slow them down for real users. The solution: a data warehouse. Operational data is periodically extracted, cleaned and transformed into an analytics-friendly format, and loaded into a separate system that analysts can query freely without affecting anyone. This pipeline is called ETL — Extract, Transform, Load.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                The data warehouse solves four problems with querying OLTP systems directly: data silos (data spread across many operational DBs), schema mismatch (OLTP schemas optimised for writes, not analytics), performance impact (expensive analytic scans slow down OLTP operations), and security (analysts shouldn't have direct access to production databases). The ETL pipeline extracts from operational sources, transforms into an analytics schema, and loads into a read-optimised warehouse. ELT flips the order — load raw first, transform inside the warehouse using its compute.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                ETL architecture: operational DBs → CDC or periodic dump → transform pipeline (dbt, Spark, Flink) → columnar warehouse (Snowflake/BigQuery/Redshift). SaaS source connectors: Fivetran, Airbyte, Singer. HTAP systems (TiDB, SingleStore) aim to serve both workloads in one — but typically by internally maintaining separate OLTP and OLAP engines behind a unified API, so the distinction remains architecturally relevant. One warehouse per enterprise is the norm; hundreds of operational DBs feed it via ETL.
                            </p>
                        )}

                        {/* ETL flow visual */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr auto 1fr', gap: '0.5rem', alignItems: 'center', marginTop: '1.75rem', marginBottom: '2rem' }}>
                            {[
                                { label: 'Operational DBs', sub: 'OLTP sources\n(Sales, Inventory, Geo…)' },
                                null,
                                { label: 'ETL Pipeline', sub: 'Extract → Transform → Load\n(Fivetran, dbt, Spark)' },
                                null,
                                { label: 'Data Warehouse', sub: 'OLAP target\n(Snowflake, BigQuery…)' },
                            ].map((item, i) => item === null ? (
                                <div key={i} style={{ textAlign: 'center', color: `${accentColor}99`, fontSize: '1.3rem', fontWeight: 300 }}>→</div>
                            ) : (
                                <div key={i} className="glass-panel" style={{ borderColor: `${accentColor}33`, textAlign: 'center', padding: '0.75rem' }}>
                                    <p style={{ margin: '0 0 0.25rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600 }}>{item.label}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.75rem', lineHeight: 1.4, whiteSpace: 'pre-line' }}>{item.sub}</p>
                                </div>
                            ))}
                        </div>

                        {/* 4. Data Lake */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            From Data Warehouse to Data Lake
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                A data warehouse forces everything into a structured relational format — good for SQL, less good for machine learning and Python-based data science. A data lake is more permissive: dump any data (structured tables, text, images, sensor readings, log files) into cheap object storage in its raw form. Data scientists can then pull whatever they need and transform it themselves. The guiding philosophy is called the "sushi principle": raw data is better — let each consumer decide how to process it.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                A data lake is a centralised repository of raw files (Parquet, Avro, JSON, images, sensor blobs) stored in object storage without a forced schema. Data scientists prefer this because ML feature engineering, NLP pipelines, and computer vision tasks are difficult to express in SQL and relational schemas. The data lake often sits between operational systems and the data warehouse — raw data lands there first (ELT), then selective portions are transformed and promoted into the warehouse. The "sushi principle": preserve raw data, don't discard information in transformation.
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Data Warehouse</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>Relational model, structured schema, SQL queries. Optimised for BI and reporting. Columnar storage (Parquet internally). Business analysts as primary users.</p>
                            </div>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Data Lake</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>Schema-on-read, raw files (Avro/Parquet/JSON/blobs), object storage. Cheap. Data scientists + ML engineers as primary users. No imposed data model.</p>
                            </div>
                        </div>

                        {/* 5. Systems of Record vs Derived Data */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Systems of Record vs Derived Data
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Here's a powerful lens for thinking about any data architecture. A "system of record" (also called the source of truth) is where data first enters the system — the primary database. It stores each fact exactly once. Everything else — the search index, the cache, the data warehouse, the ML model — is derived from it. If the cache gets corrupted, you just rebuild it. If you lose the source of truth, you've lost real data. Knowing which system is the record and which is derived prevents a lot of confusion about where to write and what to trust.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                This distinction cuts through architectural ambiguity. The <strong style={{ color: 'var(--text-primary)' }}>system of record</strong> holds normalised, canonical data — each fact represented exactly once. Any discrepancy between derived and source data is resolved in favour of the source. <strong style={{ color: 'var(--text-primary)' }}>Derived data systems</strong> (indexes, caches, search indexes, materialized views, data warehouses, trained models) are redundant by nature — they duplicate information in a form optimised for specific read patterns. They can be regenerated from the source. A database is neither inherently a system of record nor derived — it depends entirely on how it is used in the architecture.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                    <span style={{ color: accentColor, fontSize: '1.3rem', minWidth: '1.5rem' }}>①</span>
                                    <div>
                                        <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>System of Record (Source of Truth)</strong>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>Where data first enters the system. Normalised — each fact stored once. Writes go here first. If any other system disagrees with this, this wins. Examples: the primary PostgreSQL database for an e-commerce app, the Kafka event log.</p>
                                    </div>
                                </div>
                            </div>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}22` }}>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '1.3rem', minWidth: '1.5rem' }}>②</span>
                                    <div>
                                        <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>Derived Data Systems</strong>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>Read-optimised copies of the source. Redundant by design — regeneratable if lost. Includes: search indexes (Elasticsearch), caches (Redis), data warehouses (Snowflake), materialized views, ML models trained on the data. Each optimised for a specific query pattern.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 6. Cloud vs Self-Hosting */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Cloud vs Self-Hosting
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Should you run your database on servers you manage, or pay a cloud provider to manage it for you? The honest answer depends on your situation. Cloud services are faster to adopt, scale elastically, and save you from operational complexity — but you lose control, face vendor lock-in, and pay a premium for the convenience. Self-hosting costs more operational effort but is often cheaper at scale for predictable workloads, and you retain full visibility and flexibility.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                The make-vs-buy decision for infrastructure: in-house (bespoke) → self-hosted off-the-shelf (MySQL on EC2) → cloud managed service (RDS) → cloud-native SaaS (Aurora Serverless, Snowflake). Core tension: cloud services reduce operational burden but remove control; self-hosting preserves control but requires staffing. The cost comparison is workload-dependent: stable, predictable loads often favour self-hosting at scale; variable, bursty workloads (especially analytics) strongly favour cloud elasticity.
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                            {cloudProsCons.map((side) => (
                                <div key={side.side} className="glass-panel" style={{ borderColor: `${side.color}33`, background: `${side.color}06` }}>
                                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: side.color, marginBottom: '0.75rem' }}>{side.side}</h3>
                                    <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                        {side.points.map((p) => (
                                            <li key={p} style={{ color: 'var(--text-muted)', fontSize: '0.83rem', lineHeight: 1.5, display: 'flex', gap: '0.5rem' }}>
                                                <span style={{ color: side.color, minWidth: '0.8rem' }}>✓</span>
                                                {p}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>

                        {/* Cloud-native */}
                        <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Cloud-Native Architecture: Disaggregated Storage and Compute
                        </h3>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                A truly cloud-native system isn't just self-hosted software running on rented servers — it's been redesigned from scratch to exploit the cloud. The key innovation is separating storage from compute: your data lives in cheap, durable object storage (like S3), and separate compute clusters query it on demand. Scale up 100 servers for a big query, release them when done. Traditional databases tie storage and compute together on the same machine, making this kind of elasticity impossible.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Cloud-native systems disaggregate storage and compute. Storage is object storage (S3, GCS, Azure Blob): durable, cheap, scale-independent. Compute is ephemeral instances: provision on demand, release when idle. This enables independent scaling of each dimension and eliminates the cost of idle compute. The trade-off is network I/O — every read from compute to storage crosses the network. Cloud-native databases mitigate this with columnar formats (Parquet), compression, and predicate pushdown. Local disks become caches, not primary storage.
                            </p>
                        )}

                        {/* System examples table */}
                        <div style={{ marginBottom: '2.5rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.87rem' }}>
                                <thead>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: 'var(--text-muted)', fontWeight: 600, fontFamily: 'var(--font-display)' }}>Category</th>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: 'var(--text-secondary)', fontWeight: 600, fontFamily: 'var(--font-display)' }}>Self-Hosted</th>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: accentColor, fontWeight: 600, fontFamily: 'var(--font-display)' }}>Cloud-Native</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {systemExamples.map((row, i) => (
                                        <tr key={row.category} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}05` }}>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', borderBottom: '1px solid var(--border-subtle)' }}>{row.category}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.selfHosted}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.cloudNative}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mental Models */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1.25rem' }}>
                            Mental Models
                        </h2>
                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2.5rem' }}>
                            {mentalModels.map((m) => (
                                <div key={m.num} className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', borderColor: `${accentColor}22` }}>
                                    <span style={{ fontFamily: 'var(--font-display)', color: accentColor, fontSize: '0.85rem', fontWeight: 700, minWidth: '1.8rem', paddingTop: '0.1rem' }}>{m.num}</span>
                                    <div>
                                        <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.2rem' }}>{m.title}</strong>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{m.body}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Series note */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '2.5rem' }}>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the DDIA series.</strong> These notes distil <em>Designing Data-Intensive Applications</em> (2nd ed.) by Martin Kleppmann — the definitive guide to the trade-offs behind databases, messaging systems, and distributed architectures. Chapter 1 establishes the conceptual vocabulary used throughout the entire book.
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                            <Link href="/knowledge" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'center' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>↑ All Articles</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Back to Knowledge Hub</p>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
