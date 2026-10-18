'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh11BatchProcessing() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const processingSystemTypes = [
        {
            type: 'OLTP (Online Transaction Processing)',
            latency: 'Milliseconds',
            input: 'User-initiated queries or writes, small number of records at a time',
            output: 'Immediate response to user',
            priority: 'Low latency, high availability, ACID transactions',
            examples: 'PostgreSQL, MySQL, MongoDB — serving web applications',
        },
        {
            type: 'OLAP / Analytics',
            latency: 'Seconds to minutes',
            input: 'Analytical queries scanning large portions of the dataset',
            output: 'Aggregated summaries, reports',
            priority: 'Query throughput, read-heavy optimization (columnar storage)',
            examples: 'Snowflake, BigQuery, Redshift, ClickHouse',
        },
        {
            type: 'Batch Processing',
            latency: 'Minutes to hours',
            input: 'Large dataset (bounded), often entire dataset or full history',
            output: 'Derived dataset — search index, ML model, aggregate statistics',
            priority: 'Throughput, fault tolerance via retry, human-fault tolerance via immutability',
            examples: 'Hadoop MapReduce, Spark, Hive, Flink batch mode',
        },
        {
            type: 'Stream Processing',
            latency: 'Milliseconds to seconds',
            input: 'Unbounded stream of events as they arrive',
            output: 'Continuously updated derived outputs',
            priority: 'Low latency, windowing, state management',
            examples: 'Apache Kafka Streams, Flink, Spark Streaming, Dataflow',
        },
    ];

    const storageComparison = [
        {
            property: 'Structure',
            dfs: '128 MB–1 GB blocks distributed across DataNodes; directory tree via NameNode',
            objectStore: 'Flat namespace; "directories" are just key prefixes. Objects are immutable blobs.',
        },
        {
            property: 'Compute Locality',
            dfs: '✓ Excellent — YARN/Kubernetes can schedule tasks on nodes that hold the data blocks',
            objectStore: '❌ None — compute and storage are fully separated (read over network)',
        },
        {
            property: 'Mutation',
            dfs: 'Files can be appended; HBase provides random writes on top of HDFS',
            objectStore: 'Objects are immutable — to "update" you write a new object and delete the old one',
        },
        {
            property: 'Directory Listing',
            dfs: 'Efficient directory operations via NameNode metadata',
            objectStore: 'No real directories; listing objects with a prefix requires scanning and may be slow at scale',
        },
        {
            property: 'Cost Model',
            dfs: 'Fixed cluster cost; must provision for peak storage + compute',
            objectStore: 'Pay per GB stored + per operation; effectively unlimited; compute separate (e.g., EMR, Dataproc)',
        },
        {
            property: 'Durability',
            dfs: 'Default 3x replication across racks; NameNode is SPOF without HA setup',
            objectStore: '11 nines durability (AWS S3); highly available by design; no NameNode SPOF',
        },
    ];

    const mapreduceVsDataflow = [
        {
            dimension: 'Job boundary',
            mapreduce: 'Each MapReduce job is independent; intermediate results written to HDFS between jobs',
            dataflow: 'Entire workflow is one job; intermediate state stays in memory or as streams between operators',
        },
        {
            dimension: 'Sorting',
            mapreduce: 'Sort is mandatory — all map output is sorted before reduce. Even if you don\'t need sort semantics.',
            dataflow: 'Sort only when needed; often replaced by hash aggregation which is faster',
        },
        {
            dimension: 'Intermediate data',
            mapreduce: 'Written to HDFS (fault tolerant, but slow — 3x replication, fsync to disk)',
            dataflow: 'Kept in memory or local disk (spills only when needed); much faster',
        },
        {
            dimension: 'Pipelining',
            mapreduce: 'No — reduce cannot start until all map tasks are complete (full barrier)',
            dataflow: 'Yes — operators can be pipelined; output of one feeds into next without waiting',
        },
        {
            dimension: 'Fault recovery',
            mapreduce: 'Re-run individual map/reduce tasks from HDFS intermediate results',
            dataflow: 'Re-run from last checkpoint or from source (more recomputation, less I/O)',
        },
        {
            dimension: 'Examples',
            mapreduce: 'Hadoop MapReduce, Hive (compiles to MR), Pig',
            dataflow: 'Apache Spark, Apache Flink, Google Dataflow (Apache Beam), Tez',
        },
    ];

    const joinTypes = [
        {
            type: 'Sort-merge join',
            description: 'Both sides of the join are sorted by the join key, then merged. The sort step is the shuffle/reduce phase in MapReduce.',
            complexity: 'O(n log n) sort + O(n) merge',
            usedWhen: 'Large datasets where neither side fits in memory. Default in MapReduce.',
        },
        {
            type: 'Broadcast hash join (map-side join)',
            description: 'Load the small side of the join entirely into a hash table in each mapper. Stream the large side through without any shuffle.',
            complexity: 'O(n) — no shuffle, no sort',
            usedWhen: 'One side of join is small enough to fit in memory of each mapper. Very fast.',
        },
        {
            type: 'Partitioned hash join',
            description: 'Both inputs are partitioned by the join key. Each partition of the small input fits in memory. Join each pair of corresponding partitions.',
            complexity: 'O(n) with partitioned parallelism',
            usedWhen: 'Both sides too large for broadcast, but after partitioning each partition\'s small side fits in memory.',
        },
    ];

    const mentalModels = [
        {
            title: 'Immutable Inputs, Derived Outputs',
            body: 'Batch jobs take immutable input (e.g., yesterday\'s log files) and produce derived outputs (aggregates, indexes, models). If a job fails or produces bad output, you re-run it. You never corrupt the source. This human fault tolerance is a fundamental property of batch systems.',
        },
        {
            title: 'The Shuffle is the Bottleneck',
            body: 'In MapReduce and similar systems, the shuffle (sorting and transferring map output to reducers) is the most expensive operation — network-intensive, disk-intensive, requires full barrier synchronization. Dataflow engines reduce shuffle cost by avoiding unnecessary sorts and keeping intermediate data in memory.',
        },
        {
            title: 'HDFS is a Distributed Sort Machine',
            body: 'MapReduce is essentially a distributed sort utility. The "word count" example obscures this: the map-then-sort-then-reduce pattern can express any aggregation where the key space fits in a sort. This is why Hive and Pig originally compiled everything to MapReduce jobs.',
        },
        {
            title: 'Object Store + Compute Separation is the New Normal',
            body: 'The original Hadoop model (HDFS + co-located MapReduce) assumed compute locality was critical. In practice, modern networks (10–100 Gbps within a datacenter) make the cost of reading from S3/GCS acceptable. The industry has largely shifted to separated compute (Spark on EKS, Dataproc) + object store storage.',
        },
        {
            title: 'Batch Outputs Are Immutable Snapshots',
            body: 'Batch job outputs (search indexes, derived datasets, ML models) are typically written atomically — the new output replaces the old one as a single operation. Readers see either the old output or the new output, never a partial state. This contrasts sharply with streaming systems where state is continuously mutated.',
        },
        {
            title: 'Workflow Schedulers Are DAG Engines',
            body: 'Airflow, Dagster, and Prefect represent batch workflows as DAGs (directed acyclic graphs) of tasks. Each task has dependencies; the scheduler runs tasks as soon as their dependencies are complete. This is essentially the same model as Spark\'s lineage graph, just externalized to a workflow layer.',
        },
    ];

    return (
        <main>
            <section className="section" style={{ paddingTop: '3rem' }}>
                <div className="container">
                    {/* Hero */}
                    <div style={{ marginBottom: '3rem' }}>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                            <span style={{
                                background: `${accentColor}22`,
                                color: accentColor,
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.8rem',
                                fontFamily: 'var(--font-display)',
                                fontWeight: 600,
                                letterSpacing: '0.05em',
                            }}>DDIA · Ch.11</span>
                            <span style={{
                                background: 'var(--glass-bg)',
                                color: 'var(--text-muted)',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.8rem',
                            }}>24 min read</span>
                        </div>

                        <h1 className="hero-headline" style={{ marginBottom: '1.5rem' }}>
                            Batch Processing: Taming Large Datasets with Bounded Jobs
                        </h1>

                        {audience === 'Layman' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Some computations are too large to do in real time — processing an entire website's logs to build a search index, training an ML model on months of data, or generating recommendations for millions of users overnight. These are batch jobs: they take a large bounded input, run for hours, and produce a derived output. This article covers how batch processing evolved from Unix pipelines to MapReduce to modern dataflow engines like Spark.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Ch.11 of DDIA 2nd ed. covers the batch processing lineage: Unix tools as the philosophical ancestor, distributed filesystems (HDFS, GlusterFS) and object stores (S3, GCS) as storage layers, YARN/Kubernetes as resource managers, MapReduce as the foundational model, and dataflow engines (Spark, Flink) as its evolution. Key tradeoffs: sort-merge vs. hash joins, HDFS vs. object store, co-located vs. separated compute.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Batch job properties (immutable input → derived output, fault tolerance via retry), Unix tool pipeline model (sort/uniq/awk as MapReduce analog), HDFS architecture (128 MB blocks, NameNode metadata, DataNodes, 3x replication), object stores (S3/GCS immutable objects, prefix listings, separated compute), YARN (NodeManager/ResourceManager/Scheduler, DRF), workflow DAGs (Airflow/Dagster/Prefect), MapReduce model (map → shuffle/sort → reduce), dataflow engines (Spark/Flink — whole-workflow job, avoid unnecessary sorts, in-memory intermediates, pipelined execution), join strategies (sort-merge, broadcast hash, partitioned hash), output types (search indexes, materialized views, ML models).
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Processing System Types */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Three Modes of Data Processing
                    </h2>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '2rem' }}>
                        Before diving into batch processing, it helps to situate it among the three main data processing paradigms. The key dimension is latency — and with it, the design constraints that latency imposes.
                    </p>

                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['System Type', 'Latency', 'Input', 'Output', 'Priority', 'Examples'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {processingSystemTypes.map((row, i) => (
                                    <tr key={row.type} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.type}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{row.latency}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', maxWidth: '180px' }}>{row.input}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', maxWidth: '160px' }}>{row.output}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', maxWidth: '180px' }}>{row.priority}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>{row.examples}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2.5rem', background: `${accentColor}08` }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>Batch Processing's Superpower: Human Fault Tolerance</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            Because batch jobs take immutable inputs and write to new output locations, any mistakes can be corrected by re-running the job. There is no in-place mutation, no user-facing state to corrupt. This "time travel" property — the ability to go back and reprocess historical data with corrected logic — is fundamental to how data teams iterate on analytics and ML pipelines. It's the reason data pipelines use immutable storage (append-only logs, versioned snapshots) rather than mutable databases.
                        </p>
                    </div>
                </div>
            </section>

            {/* Storage */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Distributed Storage: HDFS vs. Object Stores
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            HDFS (Hadoop Distributed File System) was designed around a key assumption: moving computation to the data is cheaper than moving data to computation. Files are split into 128 MB blocks stored on DataNodes; a central NameNode tracks file-to-block mapping. YARN schedules compute tasks preferentially on nodes that hold the relevant data blocks.
                        </p>
                        <p>
                            Object stores (S3, Google Cloud Storage, Azure Blob Storage) are fundamentally different: they separate storage from compute entirely. Objects are immutable blobs stored in a flat namespace; there are no real directories. The compute-data separation means any compute cluster can read any data, enabling truly elastic scaling — but at the cost of network I/O between compute and storage.
                        </p>
                    </div>

                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Property', 'HDFS', 'Object Store (S3/GCS/Azure)'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {storageComparison.map((row, i) => (
                                    <tr key={row.property} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.property}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.dfs}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.objectStore}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* MapReduce vs Dataflow */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        MapReduce vs. Dataflow Engines
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            MapReduce popularized the concept of distributed batch processing, but its design has fundamental performance inefficiencies. A MapReduce job must write all intermediate data to HDFS between the map and reduce phases, requiring 3x replication and disk writes. Complex pipelines require multiple chained jobs, each writing to HDFS — a chain of 10 jobs means 10 full HDFS writes.
                        </p>
                        <p>
                            Dataflow engines (Spark, Flink) address this by treating an entire pipeline as a single job. Intermediate results stay in memory or local disk; the system tracks the data lineage graph (which operations produced which data) for fault recovery. Unnecessary sorts are eliminated; operators can be pipelined without barriers.
                        </p>
                    </div>

                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Dimension', 'MapReduce', 'Dataflow Engines (Spark/Flink)'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {mapreduceVsDataflow.map((row, i) => (
                                    <tr key={row.dimension} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.dimension}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.mapreduce}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.dataflow}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Joins */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Join Strategies in Batch Processing
                    </h2>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                        Joins are the most expensive operation in batch processing. Unlike single-node databases where join algorithms have been optimized for decades, distributed joins must move data across the network. The choice of join strategy has a massive impact on job performance.
                    </p>

                    <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
                        {joinTypes.map((join, i) => (
                            <div key={join.type} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${[accentColor, '#6366f1', '#10b981'][i]}` }}>
                                <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{join.type}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.5rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{join.description}</p>
                                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                                    <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.82rem' }}><strong>Complexity: </strong>{join.complexity}</p>
                                    <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.82rem' }}><strong>Best when: </strong>{join.usedWhen}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {(audience === 'Reviewer' || audience === 'Engineer') && (
                <section className="section" style={{ paddingTop: 0 }}>
                    <div className="container">
                        <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                            Batch Job Outputs
                        </h2>
                        <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                            Batch jobs typically produce one of three output types. In all cases, the output is written to a new location atomically — the job either fully succeeds (new output becomes visible) or fully fails (old output remains).
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                            {[
                                { title: 'Search Indexes', desc: 'Lucene/Solr segments built from a full corpus scan. The resulting index files are written to a new location; the search service atomically switches to the new index. Enables full-text search over billions of documents.', icon: '🔍' },
                                { title: 'Key-Value Stores', desc: 'Materialized views or denormalized lookup tables. The batch job computes the final key-value pairs and writes them directly into a read-optimized store (e.g., HFile files in HBase, SSTable files in Cassandra) with bulk loading for high throughput.', icon: '📦' },
                                { title: 'ML Models', desc: 'Feature computation, model training, model evaluation — all as batch steps. Output is a model artifact (weights, embeddings, decision tree) that a serving system loads. Model retraining pipelines run on a schedule or triggered by data drift.', icon: '🤖' },
                            ].map((item) => (
                                <div key={item.title} className="glass-panel" style={{ padding: '1.5rem' }}>
                                    <div style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>{item.icon}</div>
                                    <h3 style={{ margin: '0 0 0.5rem', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{item.title}</h3>
                                    <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.88rem', lineHeight: 1.6 }}>{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Mental Models */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2rem', fontFamily: 'var(--font-display)' }}>
                        Mental Models
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
                        {mentalModels.map((model) => (
                            <div key={model.title} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.95rem', fontWeight: 700, color: accentColor, fontFamily: 'var(--font-display)', lineHeight: 1.3 }}>{model.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>{model.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Series Footer */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div className="glass-panel article-content" style={{ padding: '2rem', textAlign: 'center', background: `${accentColor}08`, border: `1px solid ${accentColor}22` }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)', letterSpacing: '0.05em' }}>DESIGNING DATA-INTENSIVE APPLICATIONS · 2ND EDITION</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>
                            This article is part of an ongoing series distilling DDIA 2nd ed. into structured, audience-aware reading notes.
                        </p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
                        <Link href="/knowledge/ddia-ch10-consistency-consensus" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem' }}>
                            ← Ch.10: Consistency and Consensus
                        </Link>
                        <Link href="/knowledge/ddia-ch12-stream-processing" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem' }}>
                            Ch.12: Stream Processing →
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
