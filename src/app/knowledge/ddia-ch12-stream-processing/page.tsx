'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh12StreamProcessing() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const messagingSystemComparison = [
        {
            dimension: 'Message persistence',
            messageBroker: 'Typically deleted on acknowledgment (RabbitMQ, ActiveMQ). Small working set.',
            logBased: 'Retained on disk for configurable period. Consumers track their offset. S3 tiering for unlimited retention.',
        },
        {
            dimension: 'Consumer model',
            messageBroker: 'Load balancing: message delivered to exactly one consumer in a group. Fan-out: each subscriber gets each message.',
            logBased: 'Load balancing via partition assignment to consumers. Fan-out via separate consumer groups (each group reads its own offset independently).',
        },
        {
            dimension: 'Replay',
            messageBroker: '❌ Once acknowledged, message is gone. No replay.',
            logBased: '✓ Seek to any offset in the log and re-read. Full history available within retention window.',
        },
        {
            dimension: 'Ordering',
            messageBroker: 'Ordering within a queue, but load balancing breaks ordering across consumers.',
            logBased: 'Total ordering within a partition. Consumers assigned to a partition see events in order.',
        },
        {
            dimension: 'Backpressure',
            messageBroker: 'Buffer fills → drop messages or block producer. Some support overflow to disk.',
            logBased: 'Consumer lag accumulates — producer never slows. Consumers can fall behind and catch up later.',
        },
        {
            dimension: 'Throughput',
            messageBroker: 'Moderate. Better for complex routing, per-message priority.',
            logBased: 'Very high. Sequential disk writes. Batching. Kafka: millions of messages/sec per node.',
        },
    ];

    const cdcVsEventSourcing = [
        {
            aspect: 'What is captured',
            cdc: 'Row-level changes to a database — INSERTs, UPDATEs, DELETEs — extracted from the database\'s replication log or write-ahead log. The database is the system of record.',
            eventSourcing: 'Application-level business events — "user registered", "item added to cart", "payment processed." Events are the system of record; the database state is derived from them.',
        },
        {
            aspect: 'Schema',
            cdc: 'Events mirror database schema. Schema changes in the DB immediately change CDC events.',
            eventSourcing: 'Events have application-defined schemas. Schema evolution is explicit and versioned.',
        },
        {
            aspect: 'Source of truth',
            cdc: 'Database is the leader. CDC consumers (search index, cache, analytics) are followers.',
            eventSourcing: 'The event log is the source of truth. The current "state" is a materialized view derived from the log.',
        },
        {
            aspect: 'Dual-write problem',
            cdc: 'Solves it: write only to the database; CDC propagates changes to all other systems atomically (from the replication log). No dual-write race condition.',
            eventSourcing: 'Solved by design: the event log is the only write target. All projections are derived from it.',
        },
        {
            aspect: 'Time travel',
            cdc: 'Limited to log retention window.',
            eventSourcing: 'Full history — replay entire event log to reconstruct state at any point in time.',
        },
    ];

    const streamProcessingPatterns = [
        {
            pattern: 'Event-time vs. Processing-time',
            description: 'Events have two timestamps: event time (when the event occurred, embedded in the event payload) and processing time (when the stream processor saw the event). Network delays, retries, and consumer lag cause events to arrive out of order relative to event time.',
            solution: 'Use event time for windowing; track watermarks (estimated completion of a time window) to decide when to close and emit window results. Late-arriving events can be handled via allowed lateness or dedicated late data sinks.',
        },
        {
            pattern: 'Tumbling Windows',
            description: 'Fixed-size, non-overlapping time windows. Each event belongs to exactly one window. E.g., "aggregate all events in each 1-minute window."',
            solution: 'Group events by floor(event_time / window_size). Emit result when watermark passes the window boundary.',
        },
        {
            pattern: 'Sliding Windows',
            description: 'Fixed-size windows that overlap. An event may belong to multiple windows. E.g., "count events in the past 5 minutes, updated every 1 minute."',
            solution: 'More memory-intensive. Each event is assigned to multiple buckets. Flink\'s sliding window operator handles this natively.',
        },
        {
            pattern: 'Session Windows',
            description: 'Variable-length windows defined by periods of inactivity. A session ends after a gap in events exceeding a configured timeout. Used for user session analytics.',
            solution: 'No fixed duration. Window state must be merged when late events arrive within the timeout gap of a closed window.',
        },
        {
            pattern: 'Stream-Table Join',
            description: 'Enrich a stream of events with data from a slowly-changing reference table (e.g., add product details to a stream of purchase events).',
            solution: 'Load the table into a local hash map in each stream processor instance. Table updates are applied as they arrive (table is subscribed as a changelog stream).',
        },
        {
            pattern: 'Stream-Stream Join',
            description: 'Join two streams where events from both streams must be correlated within a time window. E.g., match ad impressions with subsequent ad clicks.',
            solution: 'Buffer events from both streams in a per-key state store within the join window duration. When matching event arrives, emit joined record. Evict expired buffered events.',
        },
    ];

    const kafkaVsQueues = [
        {
            property: 'Architecture',
            kafka: 'Append-only log per partition. Consumers track offset independently. Topics are split into N partitions.',
            rabbitmq: 'Message queue with routing via exchanges. Messages pushed to consumers. FIFO within queue.',
        },
        {
            property: 'Ordering',
            kafka: 'Guaranteed ordering within a partition. Cross-partition ordering requires application-level coordination.',
            rabbitmq: 'FIFO within a queue. Load balancing across consumers breaks ordering.',
        },
        {
            property: 'Consumer groups',
            kafka: 'Multiple independent consumer groups each read the full log at their own offset. Fan-out is free.',
            rabbitmq: 'Multiple consumers in a queue share messages (competing consumers). Separate queues needed for fan-out.',
        },
        {
            property: 'Throughput',
            kafka: 'Millions of messages/sec. Sequential disk I/O. OS page cache. Zero-copy sendfile(). Batching.',
            rabbitmq: 'High but lower than Kafka. Random I/O for queue management. Per-message routing overhead.',
        },
        {
            property: 'Retention',
            kafka: 'Days to weeks (configurable). Tiering to S3 for unlimited retention. Full history replayable.',
            rabbitmq: 'Until acknowledged. No replay. Dead letter queues for failed messages.',
        },
    ];

    const mentalModels = [
        {
            title: 'A Stream is an Unbounded Batch',
            body: 'The conceptual difference between batch and stream is purely the boundedness of the input. A batch job processes a finite dataset; a stream processor processes an infinite sequence of events. Many stream processing frameworks (Flink, Spark) unify both under the same API.',
        },
        {
            title: 'The Log is the Database',
            body: 'Kafka\'s log-based message broker is architecturally equivalent to a database\'s replication log. The current state of a database is the accumulated result of applying all past writes in order. The log IS the source of truth — the table is just a projection. This is the key insight behind event sourcing and CDC.',
        },
        {
            title: 'Dual-Write is a Race Condition',
            body: 'Writing the same data to two systems (e.g., database AND search index) introduces a race condition: the database write succeeds but the search write fails, or vice versa. CDC solves this: write only to the database; treat the replication log as the event stream that propagates changes to all other systems.',
        },
        {
            title: 'Consumer Lag is Not Always Bad',
            body: 'With log-based brokers, a slow consumer simply falls behind — it doesn\'t slow down producers or other consumers. Lag can be monitored and alerts set on it. Consumers can catch up during low-traffic periods. This property enables batch and stream processing to share the same message bus.',
        },
        {
            title: 'Watermarks Are Estimates, Not Guarantees',
            body: 'A watermark of "event time T" means the stream processor believes all events with timestamps ≤ T have been received. This is an estimate — late-arriving events can arrive after the watermark, requiring a decision: include in the window (recompute) or route to a late data sink. There is no perfect watermark in a real distributed system.',
        },
        {
            title: 'State is the Hard Part of Stream Processing',
            body: 'Stateless stream processing (filter, map, project) is simple. The hard problems are stateful: windowed aggregations, joins across streams, maintaining running totals. State must be persistent (survives processor restarts), correctly keyed (each key\'s state must be co-located), and queryable. Flink\'s RocksDB state backend is designed specifically for this.',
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
                            }}>DDIA · Ch.12</span>
                            <span style={{
                                background: 'var(--glass-bg)',
                                color: 'var(--text-muted)',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.8rem',
                            }}>26 min read</span>
                        </div>

                        <h1 className="hero-headline" style={{ marginBottom: '1.5rem' }}>
                            Stream Processing: Taming Infinite Event Sequences in Real Time
                        </h1>

                        {audience === 'Layman' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                A batch job takes a pile of data and processes it overnight. But what about data that never stops arriving — user clicks, sensor readings, payment transactions? Stream processing handles the continuous flow of events, producing outputs (alerts, aggregates, recommendations) with seconds or milliseconds of latency instead of hours. This article covers how stream processing works, the tools that power it (Kafka, Flink), and the hard problems around ordering, state, and fault tolerance.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Ch.12 of DDIA 2nd ed. covers message brokers (traditional queues vs. log-based), Kafka architecture (append-only log, partitions, consumer groups, offsets, disk-based ring buffer), CDC and event sourcing, keeping derived data in sync, and stream processing patterns: windowing (tumbling, sliding, session), joins (stream-table, stream-stream), fault tolerance via checkpointing, and output sinks.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Messaging semantics (drop/buffer/backpressure), direct messaging (UDP multicast, ZeroMQ, webhooks), traditional brokers (RabbitMQ — delete on ack, load balancing, fan-out via multiple queues, dead letter queues), log-based brokers (Kafka/Kinesis — append-only log, partition monotonic offsets, consumer groups with per-partition offsets, disk ring buffer, S3 tiering), CDC (replication log as event stream, solving dual-write), event sourcing, stream processing patterns (event time vs. processing time, watermarks, tumbling/sliding/session windows, stream-table join, stream-stream join), fault tolerance (at-least-once, exactly-once via idempotent writes + distributed transactions, Flink checkpointing).
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Messaging Systems */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Messaging Systems: Traditional Brokers vs. Log-Based Brokers
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Messaging systems decouple producers (who write events) from consumers (who process them). The key architectural question is whether the system behaves like a message queue (consume and discard) or like a database (persist and replay).
                        </p>
                    </div>

                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Dimension', 'Traditional Message Broker', 'Log-Based Broker (Kafka/Kinesis)'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {messagingSystemComparison.map((row, i) => (
                                    <tr key={row.dimension} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.dimension}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.messageBroker}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.logBased}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        Kafka Deep Dive
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                        {[
                            { title: 'Log as Storage', desc: 'Each topic partition is an append-only log file. Producers append records; consumers read from any offset. Sequential disk I/O enables very high throughput — OS page cache makes reads fast without additional in-memory buffering.', icon: '📝' },
                            { title: 'Partitions for Parallelism', desc: 'A topic is split into N partitions, each assigned to a broker. Producers choose a partition by key hash or round-robin. Each consumer group assigns partitions to consumers — N partitions = N parallel consumers in a group.', icon: '⚡' },
                            { title: 'Consumer Offsets', desc: 'Each consumer group tracks its read position (offset) per partition. Offset is committed back to Kafka (or stored externally). This enables replaying from any offset, independent consumer groups, and seamless consumer restarts.', icon: '📍' },
                            { title: 'Object Storage Tiering', desc: 'Segments older than the hot retention period are tiered to S3/GCS. Consumers can still read from tiered storage — infinite retention at low cost. Kafka\'s Tiered Storage (since 3.x) makes this production-ready.', icon: '🌊' },
                        ].map((item) => (
                            <div key={item.title} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>{item.icon}</div>
                                <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{item.title}</h4>
                                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.85rem', lineHeight: 1.6 }}>{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CDC and Event Sourcing */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Change Data Capture and Event Sourcing
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            A common problem in data architectures is keeping multiple systems in sync: a relational database, a search index, a cache, and an analytics database all need to reflect the same data. The naive approach — writing to each system in parallel (dual-write) — is a race condition: what happens if the database write succeeds but the search write fails?
                        </p>
                        <p>
                            CDC and event sourcing both solve this by making one system the undisputed source of truth and treating all others as derived views. They differ in what the source of truth is.
                        </p>
                    </div>

                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Aspect', 'Change Data Capture (CDC)', 'Event Sourcing'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {cdcVsEventSourcing.map((row, i) => (
                                    <tr key={row.aspect} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.aspect}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.cdc}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.eventSourcing}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2.5rem', background: `${accentColor}08` }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>CDC Tools in Practice</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            CDC reads from the database's replication log (PostgreSQL WAL, MySQL binlog, MongoDB oplog) rather than polling via queries — this avoids impacting the database under load. Tools: <strong>Debezium</strong> (open-source, reads from multiple databases, writes to Kafka), <strong>Maxwell</strong> (MySQL), <strong>Airbyte</strong> (broader connectivity), <strong>Fivetran/Stitch</strong> (managed). A full history snapshot is taken once to initialize consumers; subsequent changes stream from the log. Consumers can replay from any point in the retained history.
                        </p>
                    </div>
                </div>
            </section>

            {/* Stream Processing Patterns */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Stream Processing Patterns
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p>
                            Real-world stream processing is more complex than filtering or mapping events one at a time. The hard problems involve aggregating events across time (windows), correlating events across streams (joins), and doing so correctly even when events arrive late or out of order.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {streamProcessingPatterns.map((pattern, i) => (
                            <div key={pattern.pattern} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${[accentColor, '#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'][i]}` }}>
                                <h3 style={{ margin: '0 0 0.5rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{pattern.pattern}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.75rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{pattern.description}</p>
                                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}><strong>Approach: </strong>{pattern.solution}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {(audience === 'Reviewer' || audience === 'Engineer') && (
                <section className="section" style={{ paddingTop: 0 }}>
                    <div className="container">
                        <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                            Fault Tolerance: At-Least-Once vs. Exactly-Once
                        </h2>
                        <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                            <p style={{ marginBottom: '1rem' }}>
                                Stream processors can fail mid-processing. The guarantees available depend on the system and output sink:
                            </p>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                            {[
                                { title: 'At-least-once', desc: 'Messages may be processed multiple times (if consumer crashes before committing offset). Acceptable if processing is idempotent (applying it twice has the same effect as once). Used by most simple stream pipelines.', color: '#f59e0b' },
                                { title: 'At-most-once', desc: 'Messages may be skipped but never processed twice. Offset is committed before processing. Acceptable for lossy analytics (a dropped metric doesn\'t matter), never for financial transactions.', color: '#f87171' },
                                { title: 'Exactly-once', desc: 'Each message is processed exactly once, even if failures occur. Achieved via: (1) idempotent writes + offset-as-part-of-output, or (2) distributed transactions across consumer offset store and output sink. Flink uses periodic checkpointing + transactional sinks.', color: '#4ade80' },
                            ].map((item) => (
                                <div key={item.title} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${item.color}` }}>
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
                        <Link href="/knowledge/ddia-ch11-batch-processing" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem' }}>
                            ← Ch.11: Batch Processing
                        </Link>
                        <Link href="/knowledge/ddia-ch13-streaming-philosophy" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem' }}>
                            Ch.13: A Philosophy of Streaming Systems →
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
