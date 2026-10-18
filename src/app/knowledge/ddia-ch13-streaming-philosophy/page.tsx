'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh13StreamingPhilosophy() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const dataIntegrationChallenges = [
        {
            challenge: 'No single tool fits all access patterns',
            description: 'OLTP databases are fast for point queries but slow for analytics. Search indexes support full-text search but not aggregations. Caches serve low-latency reads but lose data on restart. Data warehouses handle analytics but are stale by hours.',
            solution: 'Accept that you need multiple specialized systems. The problem becomes: how do you keep them in sync?',
        },
        {
            challenge: 'Dual-write is a race condition',
            description: 'Writing the same data to two systems in parallel (e.g., database + search index) risks inconsistency: one write succeeds, one fails, and you have no atomic way to roll back. The two systems are now out of sync and may be undetectable.',
            solution: 'Designate one system as the leader (source of truth). Derive all other systems from it via CDC or event log replay.',
        },
        {
            challenge: 'Total ordering across partitions is hard',
            description: 'In a sharded system, there is no single global event log. Events on different shards have no total ordering. Microservices with independent databases have even less coordination. A user action may touch multiple services with no shared clock.',
            solution: 'Accept causal ordering (Lamport/hybrid clocks) for most use cases. Use consensus for the cases that truly require total ordering.',
        },
        {
            challenge: 'Schema evolution breaks pipelines',
            description: 'When the source schema changes (new column, renamed field, type change), all downstream consumers must update. In tightly coupled architectures, this cascade is painful and slow.',
            solution: 'Use a schema registry (Confluent Schema Registry with Avro/Protobuf). Consumers opt into schemas they support. Forward and backward compatibility rules enforce safe evolution.',
        },
    ];

    const derivedVsDistributed = [
        {
            approach: 'Derived Data via CDC/Event Log',
            description: 'One system is the authoritative source of truth. Changes propagate asynchronously to derived systems via CDC or an event log. Search index, cache, and analytics DB are all followers.',
            consistency: 'Eventually consistent across derived systems. Primary is always consistent.',
            failure: 'Derived systems can lag or be unavailable; primary continues to work. On recovery, derived systems replay from the log.',
            suitable: 'Most data synchronization use cases. Acceptable when derived systems can be slightly stale.',
        },
        {
            approach: 'Distributed Transactions (2PC/XA)',
            description: 'A coordinator orchestrates an atomic commit across multiple systems. All participants either commit or abort together. Provides atomicity across heterogeneous systems.',
            consistency: 'Immediately consistent across all systems after commit.',
            failure: 'Coordinator is a SPOF. If coordinator crashes after preparing but before committing, participants are blocked indefinitely (in-doubt transactions). Very expensive.',
            suitable: 'When strong cross-system atomicity is required. Rarely used in modern architectures due to operational complexity.',
        },
    ];

    const architectureComparison = [
        {
            architecture: 'Lambda Architecture',
            description: 'Run both a batch layer (processes full history, high accuracy) and a speed layer (processes recent data, low latency). A serving layer merges results from both.',
            pros: 'Handles both historical reprocessing and low-latency queries. Batch layer can correct errors in the speed layer.',
            cons: 'Two codebases to maintain (often in different frameworks). Complexity of merging results. Speed layer results replaced by batch results eventually — but "eventually" may be hours. Code divergence between the two layers leads to inconsistencies.',
            verdict: '⚠ Largely abandoned in favor of Kappa',
        },
        {
            architecture: 'Kappa Architecture',
            description: 'Process everything as a stream. For reprocessing, replay the event log through a new version of the stream processor. No separate batch layer.',
            pros: 'Single codebase. Simpler to operate. Reprocessing by replaying the log with a new consumer group — run new and old in parallel, swap when ready.',
            cons: 'Stream processor must be able to handle both high-throughput reprocessing (batch-like) and low-latency production traffic. Log must retain full history or a sufficient lookback.',
            verdict: '✓ Preferred modern approach',
        },
    ];

    const unbundledDatabaseComponents = [
        {
            component: 'Storage',
            traditional: 'Database manages its own storage format (B-tree, LSM-tree) internally',
            unbundled: 'Object store (S3) + columnar format (Parquet, ORC) + table catalog (Iceberg, Delta Lake, Hudi)',
        },
        {
            component: 'Query execution',
            traditional: 'Database\'s query planner and executor, tightly coupled to storage',
            unbundled: 'Query engine (Trino/Presto, Spark, DuckDB) reads from any compatible storage format',
        },
        {
            component: 'Change propagation',
            traditional: 'Database replication log, accessible only within the database ecosystem',
            unbundled: 'CDC tool (Debezium) + Kafka log. Any consumer can subscribe to any change stream.',
        },
        {
            component: 'Indexing',
            traditional: 'Database maintains indexes on write path, tightly coupled to storage engine',
            unbundled: 'Search index (Elasticsearch/OpenSearch) maintained as a CDC consumer. Updated asynchronously.',
        },
        {
            component: 'Caching',
            traditional: 'Database buffer pool; application-level cache (Memcached) managed separately',
            unbundled: 'Redis/Memcached maintained as a CDC consumer. Cache invalidation driven by change events.',
        },
    ];

    const mentalModels = [
        {
            title: 'Derive, Don\'t Synchronize',
            body: 'Instead of trying to keep multiple systems in sync via dual-write or distributed transactions, make one system the source of truth and derive all others. This shifts the problem from coordination (hard, failure-prone) to transformation (composable, retry-able, replayable).',
        },
        {
            title: 'The Application as a Dataflow Graph',
            body: 'Modern data-intensive applications are not monoliths reading from one database. They are graphs of data transformations: events flow from sources through CDC pipelines, stream processors, batch jobs, and into serving systems. Designing the application is designing the dataflow.',
        },
        {
            title: 'Reprocessing is a Superpower',
            body: 'When the business logic changes, you don\'t need to go back in time and change history. You keep the immutable event log and re-derive all outputs by replaying the log through new logic. This is how data teams evolve analytics, retrain ML models, and fix bugs in derived data — without touching source data.',
        },
        {
            title: 'Unbundling the Database',
            body: 'A database is a bundle of: storage, indexing, query execution, change propagation, caching. Each of these can be implemented as a separate specialized system. "Unbundling" means choosing the best component for each function and connecting them via standard interfaces (Kafka, Parquet, Iceberg). More flexible, more operationally complex.',
        },
        {
            title: 'Loose Coupling via the Event Log',
            body: 'When systems communicate via an event log (Kafka) rather than direct API calls, they are loosely coupled: producers don\'t know who their consumers are; consumers can be added or removed without touching producers; consumers can be at different points in the log. This is the architectural benefit of CDC over direct database connections.',
        },
        {
            title: 'Avoiding Coordination is a Design Goal',
            body: 'Every time two services or systems must coordinate — via locks, distributed transactions, or consensus — there is a performance cost, an availability risk (what if one side is down?), and a complexity tax. Designing systems that derive state from immutable logs rather than coordinate on mutable state avoids most of this coordination overhead.',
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
                            }}>DDIA · Ch.13</span>
                            <span style={{
                                background: 'var(--glass-bg)',
                                color: 'var(--text-muted)',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.8rem',
                            }}>22 min read</span>
                        </div>

                        <h1 className="hero-headline" style={{ marginBottom: '1.5rem' }}>
                            A Philosophy of Streaming Systems: Putting the Pieces Together
                        </h1>

                        {audience === 'Layman' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                The final chapter of DDIA steps back from the technical details and asks: how do you design a modern data system from all these pieces? Rather than trying to find one database that does everything, the answer is to compose specialized tools — databases, search indexes, caches, stream processors — and connect them using event logs. This article covers the architectural philosophy behind that approach.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Ch.13 of DDIA 2nd ed. synthesizes the book's themes into architectural principles: data integration challenges (no single tool, dual-write problems), reasoning about dataflows, derived vs. distributed transactions, ordering events for causality, lambda vs. kappa architectures, "unbundling" databases (federated reads via Trino/FDW, unified writes via CDC/event logs), loose coupling benefits, and designing applications around dataflow with immutable state and derived views.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Data integration challenge taxonomy, CDC vs. dual writes (race condition analysis), derived vs. distributed transactions (XA protocol problems: in-doubt transactions, coordinator SPOF, heterogeneous system incompatibility), limits of total ordering in microservices/geo-distributed/sharded systems, ordering events for causality (Lamport/HLC vs. linearizable IDs), batch+stream outputs as derived data (search indexes, materialized views, ML models), reprocessing via log replay, lambda (batch+speed+serving layers, code divergence problem) vs. kappa (stream-only, replay for reprocessing) architectures, unbundling databases (federated reads: Trino/PrestoSQL/FDW; unified writes: CDC+Kafka), loose coupling design, application as dataflow graph (separation of state and code).
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Data Integration Challenge */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        The Data Integration Problem
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            The central premise of this chapter is that no single data storage or processing tool is right for all access patterns and workloads. Most applications end up using several specialized systems: a relational database for OLTP, a search index for full-text search, a cache for low-latency reads, a data warehouse for analytics, a message queue for async processing. The problem is keeping them all in sync.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {dataIntegrationChallenges.map((item, i) => (
                            <div key={item.challenge} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                    <span style={{
                                        minWidth: '2rem', height: '2rem',
                                        background: `${accentColor}22`,
                                        border: `1px solid ${accentColor}44`,
                                        borderRadius: '6px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: accentColor, fontWeight: 700, fontSize: '0.85rem',
                                        fontFamily: 'var(--font-display)',
                                    }}>{i + 1}</span>
                                    <div>
                                        <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{item.challenge}</h3>
                                        <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.5rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{item.description}</p>
                                        <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}><strong>Solution: </strong>{item.solution}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Derived vs Distributed Transactions */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Derived Data vs. Distributed Transactions
                    </h2>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '2rem' }}>
                        There are two main approaches to keeping multiple systems in sync. They represent a fundamental tradeoff between consistency guarantees and operational complexity.
                    </p>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {derivedVsDistributed.map((item, i) => (
                            <div key={item.approach} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${i === 0 ? accentColor : '#6366f1'}` }}>
                                <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{item.approach}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.75rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{item.description}</p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                                    <div style={{ background: 'var(--glass-bg)', borderRadius: '8px', padding: '0.75rem' }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>CONSISTENCY</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.85rem' }}>{item.consistency}</p>
                                    </div>
                                    <div style={{ background: 'var(--glass-bg)', borderRadius: '8px', padding: '0.75rem' }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>FAILURE BEHAVIOR</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.85rem' }}>{item.failure}</p>
                                    </div>
                                    <div style={{ background: 'var(--glass-bg)', borderRadius: '8px', padding: '0.75rem' }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>BEST FOR</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.85rem' }}>{item.suitable}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Lambda vs Kappa */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Lambda vs. Kappa Architecture
                    </h2>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '2rem' }}>
                        Two competing architectural patterns address the need for both low-latency results and the ability to reprocess historical data with corrected logic.
                    </p>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {architectureComparison.map((arch, i) => (
                            <div key={arch.architecture} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${i === 0 ? '#f59e0b' : '#4ade80'}` }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{arch.architecture}</h3>
                                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', background: 'var(--glass-bg)', padding: '0.2rem 0.5rem', borderRadius: '6px' }}>{arch.verdict}</span>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.75rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{arch.description}</p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    <div>
                                        <p style={{ color: '#4ade80', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>PROS</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.85rem', lineHeight: 1.5 }}>{arch.pros}</p>
                                    </div>
                                    <div>
                                        <p style={{ color: '#f87171', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>CONS</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.85rem', lineHeight: 1.5 }}>{arch.cons}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Unbundling Databases */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Unbundling the Database
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            A traditional monolithic database bundles together several distinct functions. The "unbundled database" vision is to implement each function as a best-of-breed component, connected via standard interfaces. This provides flexibility at the cost of operational complexity.
                        </p>
                        <p>
                            Two complementary directions: federated reads (query across multiple stores as if they were one — Trino, PostgreSQL FDW) and unified writes (propagate writes to all stores via CDC/event log — a single authoritative write path, all others derived).
                        </p>
                    </div>

                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Component', 'Traditional (Bundled)', 'Unbundled'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {unbundledDatabaseComponents.map((row, i) => (
                                    <tr key={row.component} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.component}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.traditional}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.unbundled}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2.5rem', background: `${accentColor}08` }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>The Application as a Dataflow Graph</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            The synthesizing insight of DDIA is that a data-intensive application can be thought of as a dataflow graph: immutable events flow in from sources, through a series of transformations (stream processors, batch jobs, CDC pipelines), and into derived views (search indexes, caches, analytics databases, serving APIs). Application code is a derivation function — it transforms one representation of data into another. State and code are separated: state lives in the event log and its derived materializations; code lives in the processors. This separation makes evolution, debugging, and reprocessing far more tractable than traditional architectures where state is buried in mutable database tables.
                        </p>
                    </div>
                </div>
            </section>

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

            {/* Series Conclusion */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div className="glass-panel article-content" style={{ padding: '2rem', textAlign: 'center', background: `${accentColor}08`, border: `1px solid ${accentColor}22`, marginBottom: '2rem' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem', fontFamily: 'var(--font-display)', letterSpacing: '0.05em' }}>END OF SERIES · DESIGNING DATA-INTENSIVE APPLICATIONS · 2ND EDITION</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            This is the final chapter in the DDIA reading notes series. The series covered Ch.1–13, tracing the full arc from single-machine storage engines and data models through distributed replication, sharding, transactions, the trouble with distributed systems, consistency, consensus, and finally batch and stream processing architectures. The throughline: the fundamental tradeoffs — consistency vs. availability, latency vs. throughput, simplicity vs. generality — recur throughout every layer of the stack.
                        </p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
                        <Link href="/knowledge/ddia-ch12-stream-processing" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem' }}>
                            ← Ch.12: Stream Processing
                        </Link>
                        <Link href="/knowledge" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem' }}>
                            ← Back to Knowledge Hub
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
