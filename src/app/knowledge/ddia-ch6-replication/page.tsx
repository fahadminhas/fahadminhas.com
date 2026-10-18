'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh6Replication() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const replicationComparison = [
        {
            dimension: 'Write availability',
            singleLeader: '❌ Single point of failure — leader must be reachable',
            multiLeader: '✓ Any region\'s leader accepts writes independently',
            leaderless: '✓ Any w-of-n replicas accepting writes succeeds',
        },
        {
            dimension: 'Read availability',
            singleLeader: '✓ Any follower (may be stale) or leader (fresh)',
            multiLeader: '✓ Any follower or leader',
            leaderless: '✓ Query r replicas, take newest',
        },
        {
            dimension: 'Consistency strength',
            singleLeader: '✓ Strongest — total write order enforced by leader',
            multiLeader: '⚠️ Weaker — conflicts possible; no global total order',
            leaderless: '⚠️ Eventual — quorum overlap gives probabilistic freshness',
        },
        {
            dimension: 'Failover complexity',
            singleLeader: '⚠️ Leader election, split brain risk, write loss risk',
            multiLeader: '✓ Regions operate independently; no failover needed',
            leaderless: '✓ No failover concept — system degrades gracefully',
        },
        {
            dimension: 'Conflict handling',
            singleLeader: '✓ None — total order prevents conflicts',
            multiLeader: '❌ Must detect and resolve (LWW, CRDTs, manual)',
            leaderless: '❌ Must detect and resolve (LWW, CRDTs)',
        },
        {
            dimension: 'Latency (multi-region)',
            singleLeader: '❌ All writes cross the inter-region link to the leader',
            multiLeader: '✓ Writes processed locally; inter-region replication async',
            leaderless: '✓ Write to local replicas; cross-region async',
        },
        {
            dimension: 'Best suited for',
            singleLeader: 'OLTP, financial systems requiring strong consistency',
            multiLeader: 'Geo-distributed apps, offline-first / local-first software',
            leaderless: 'High-availability key-value stores (Cassandra, Riak, DynamoDB)',
        },
    ];

    const consistencyModels = [
        {
            model: 'Eventual consistency',
            guarantee: 'If no new writes are made, all replicas will eventually converge to the same value',
            strength: 'Weakest',
            implementation: 'Default in asynchronous replication — the baseline guarantee',
            whenEnough: 'Analytics, caches, social media likes/view counts',
        },
        {
            model: 'Read-your-writes (read-after-write)',
            guarantee: 'A user always sees their own writes immediately after submitting them',
            strength: 'Moderate',
            implementation: 'Read own profile/data from leader; track write timestamps; use sticky sessions',
            whenEnough: 'User profile pages, form submissions, comment threads',
        },
        {
            model: 'Monotonic reads',
            guarantee: 'A user will never see time go backward — once they\'ve seen a value, they won\'t see an older one',
            strength: 'Moderate',
            implementation: 'Route each user to the same replica consistently (hash user-id → replica)',
            whenEnough: 'Activity feeds, comment sections, paginated data',
        },
        {
            model: 'Consistent prefix reads',
            guarantee: 'Reads will see writes in causal order — no seeing an answer before the question',
            strength: 'Moderate',
            implementation: 'Write causally related operations to same shard; or track causal dependencies explicitly',
            whenEnough: 'Sharded databases with causally related writes across shards',
        },
        {
            model: 'Linearizability (strong consistency)',
            guarantee: 'The system behaves as if there is only one replica — all reads return the most recently written value',
            strength: 'Strongest',
            implementation: 'Synchronous replication + quorum reads from leader (see Ch.10)',
            whenEnough: 'Bank balances, unique username registration, leader election',
        },
    ];

    const conflictResolutionStrategies = [
        {
            strategy: 'Conflict avoidance',
            howItWorks: 'Route all writes for a given record through the same leader — makes multi-leader behave like single-leader for that record',
            tradeoff: 'Breaks when you need to change the designated leader (region failure, user migration)',
            usedIn: 'Geo-distributed databases with "home region" per user',
        },
        {
            strategy: 'Last Write Wins (LWW)',
            howItWorks: 'Attach a timestamp to each write; always keep the one with the highest timestamp — concurrent writes resolved by discarding "losers"',
            tradeoff: '⚠️ Data loss — successfully committed writes are silently discarded. Sensitive to clock skew; use logical clocks to mitigate',
            usedIn: 'Cassandra (default), ScyllaDB; acceptable only for immutable key-value data',
        },
        {
            strategy: 'Manual / sibling merge',
            howItWorks: 'Keep all concurrent values as siblings; return them all on read; let application code or user resolve',
            tradeoff: 'API complexity; risky if merging carelessly (Amazon shopping cart ghost item bug — deleted items reappeared)',
            usedIn: 'CouchDB; any system where data loss is unacceptable',
        },
        {
            strategy: 'Automatic merge (CRDTs)',
            howItWorks: 'Conflict-free Replicated Data Types: mathematical data structures (counters, sets, maps, text) that merge deterministically regardless of operation order',
            tradeoff: 'Limited to CRDT-compatible data types; some operations (delete) require tombstones',
            usedIn: 'Riak (sets/maps), Redis Enterprise, Automerge/Yjs (collaborative text editing)',
        },
        {
            strategy: 'Operational Transformation (OT)',
            howItWorks: 'Record operations at an index; when replicas exchange operations, transform each operation\'s index to account for concurrent operations already applied',
            tradeoff: 'Complex to implement correctly; significant algorithmic subtlety',
            usedIn: 'Google Docs (real-time collaborative text editing), ShareDB',
        },
    ];

    const replicationLogTypes = [
        {
            type: 'Statement-based',
            how: 'Replicate the SQL INSERT/UPDATE/DELETE statement text itself',
            problems: 'Non-deterministic functions (NOW(), RAND()); triggers; auto-increment with ordering dependencies',
            verdict: '❌ Mostly abandoned — too many edge cases',
        },
        {
            type: 'WAL shipping',
            how: 'Ship the storage engine\'s Write-Ahead Log bytes to followers',
            problems: 'Tightly coupled to storage engine internals — prevents independent version upgrades on followers',
            verdict: '⚠️ Used by PostgreSQL/Oracle streaming replication; zero-downtime upgrades require logical replication',
        },
        {
            type: 'Logical (row-based) replication',
            how: 'Log each row mutation (insert: full row; update: old key + new values; delete: primary key). Storage-engine independent',
            problems: 'Slightly more verbose than WAL; must handle large transactions',
            verdict: '✓ Best general choice — decoupled from storage engine, supports CDC/change data capture',
        },
        {
            type: 'Trigger-based',
            how: 'Application-level triggers write change records to a separate table; external process reads and replicates',
            problems: 'High overhead; bug-prone; only subset of changes',
            verdict: '⚠️ Use for selective replication or cross-database migrations only',
        },
    ];

    const quorumMath = [
        { scenario: 'n=3, w=2, r=2', canTolerate: '1 unavailable node', notes: 'Typical setup: majority quorums, tolerates 1 failure' },
        { scenario: 'n=5, w=3, r=3', canTolerate: '2 unavailable nodes', notes: 'Higher durability; slower writes (must wait for 3)' },
        { scenario: 'n=3, w=3, r=1', canTolerate: '0 for writes, 2 for reads', notes: 'Maximum durability writes, fast reads — fragile write path' },
        { scenario: 'n=3, w=1, r=3', canTolerate: '2 for writes, 0 for reads', notes: 'Fast writes, always-consistent reads — leader-like reads' },
        { scenario: 'n=5, w=5, r=1', canTolerate: '0 for writes', notes: 'Synchronous writes to all — maximum consistency, zero fault tolerance on writes' },
    ];

    const mentalModels = [
        {
            label: 'Replication lag is a time machine bug',
            detail: 'Followers replicate asynchronously — a read on a lagging follower can return a value from seconds or minutes ago. The three lag anomalies (read-your-writes, monotonic reads, consistent prefix reads) are all variants of "time appears to go backward." Choose a database that provides the consistency level you need, or route reads carefully.',
        },
        {
            label: 'Failover is never free',
            detail: 'Leader election has three steps (detect → elect → reconfigure), each with failure modes. The GitHub incident (MySQL auto-increment key collision after failover) shows that discarding a failed leader\'s committed writes can corrupt application-level invariants. Split brain + STONITH is the distributed systems equivalent of a fire drill that burns down the building.',
        },
        {
            label: 'Multi-leader trades consistency for availability',
            detail: 'The moment two leaders can independently accept writes to the same record, conflicts become possible. There is no way around this — it is a fundamental limitation of distributed systems. The CAP theorem formalises this. Multi-leader gives you write availability across network partitions at the cost of needing conflict resolution.',
        },
        {
            label: 'Quorums give probabilistic not absolute freshness',
            detail: 'Even with w + r > n, edge cases exist: a node carrying a new value can fail and be restored from an old replica; a rebalance in progress can make quorums not overlap; a concurrent read/write can produce non-monotonic results. Dynamo-style databases are optimised for availability — don\'t treat them as strongly consistent.',
        },
        {
            label: 'CRDTs are the math behind eventual consistency',
            detail: 'Conflict-free Replicated Data Types guarantee that all replicas converge to the same state regardless of operation arrival order, without requiring coordination. The key insight: design data types whose merge function is commutative, associative, and idempotent. Counters, sets, maps, and even collaborative text can be modelled as CRDTs.',
        },
        {
            label: 'Version vectors track causal history',
            detail: 'To distinguish "A happened before B" from "A and B are concurrent," each replica maintains a per-key version number. The collection across all replicas is a version vector (related to but subtly different from a vector clock). When version vectors overlap, one operation supersedes the other; when they don\'t, the writes are concurrent and must be merged.',
        },
    ];

    return (
        <main>
            <section className="section" style={{ paddingTop: '6rem', paddingBottom: '2rem' }}>
                <div className="container" style={{ maxWidth: '860px' }}>

                    {/* ── Back nav ── */}
                    <Link
                        href="/knowledge"
                        style={{ color: accentColor, textDecoration: 'none', fontSize: '0.9rem', display: 'inline-block', marginBottom: '2rem' }}
                    >
                        ← Back to Knowledge Hub
                    </Link>

                    {/* ── Hero ── */}
                    <div style={{ marginBottom: '3rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                            <span style={{ background: `${accentColor}22`, color: accentColor, padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 600 }}>
                                DDIA · Ch.6
                            </span>
                            <span style={{ background: 'var(--glass-bg)', color: 'var(--text-muted)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem' }}>
                                Data &amp; Systems
                            </span>
                            <span style={{ background: 'var(--glass-bg)', color: 'var(--text-muted)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem' }}>
                                28 min read
                            </span>
                        </div>

                        <h1 className="hero-headline" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '1.25rem', lineHeight: 1.15 }}>
                            Replication: Keeping Copies in Sync Across a Distributed System
                        </h1>

                        {audience === 'Layman' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                Why do databases keep multiple copies of your data, and why is it so hard to keep them all in sync? This article walks through single-leader, multi-leader, and leaderless replication — the three main strategies for distributing data across servers — and explains the strange consistency anomalies that can emerge when copies fall out of step.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                Chapter 6 reading notes from DDIA 2nd Ed. — covering the replication algorithms (single-leader, multi-leader, leaderless/Dynamo-style), the five consistency models (eventual through linearizable), conflict detection and resolution strategies (LWW, CRDTs, OT, version vectors), and the real-world failure modes that make distributed replication so difficult in practice.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                A structured treatment of replication: single-leader (synchronous/async/semi-sync, follower setup via snapshot+catch-up, failover failure modes including STONITH/split-brain/GitHub auto-increment incident), replication log types (statement-based, WAL shipping, logical/row-based), replication lag anomalies and their consistency-model solutions, multi-leader (geo-distributed, sync engines/local-first, topologies, conflict resolution via LWW/CRDTs/OT), and leaderless/Dynamo-style (quorum reads/writes n/w/r, read repair, hinted handoff, anti-entropy, version vectors).
                            </p>
                        )}
                    </div>

                    <div className="article-content">

                        {/* ── Why Replicate ── */}
                        <h2>Why Keep Multiple Copies?</h2>
                        <p>
                            Replication means keeping a copy of the same data on multiple machines connected via a network. Three reasons motivate this:
                        </p>
                        <p>
                            <strong>Latency</strong> — by placing replicas geographically close to users, read requests can be served from a nearby node rather than across the world. <strong>Availability</strong> — if one machine fails, others can continue serving requests without interruption. <strong>Scalability</strong> — read throughput can be increased by distributing reads across multiple replicas (writes still bottleneck unless you use multi-leader or leaderless replication).
                        </p>
                        <p>
                            The hard problem: every write to the database must also be replicated to every replica. If replication were instantaneous and never failed, it would be trivial. The difficulties arise from handling changes over time — schema evolution, changing replication lag, and node failures — while data is being written.
                        </p>

                        {/* ── Three Algorithms ── */}
                        <h2>The Three Replication Algorithms</h2>
                        <p>
                            Almost all replication systems use one of three fundamental approaches. Each makes different trade-offs between write availability, consistency, and operational complexity.
                        </p>

                        {/* Comparison table */}
                        <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontWeight: 600, whiteSpace: 'nowrap' }}>Dimension</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Single-Leader</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Multi-Leader</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Leaderless</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {replicationComparison.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.dimension}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.singleLeader}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.multiLeader}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.leaderless}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* ── Single-Leader ── */}
                        <h2>Single-Leader Replication</h2>
                        <p>
                            In single-leader replication (also called <em>active/passive</em> or <em>master/slave</em>), one replica is designated the leader. All writes go to the leader, which processes them and simultaneously writes them to a <em>replication log</em> (or <em>change stream</em>). Followers read the replication log and apply the same writes in the same order, so that their local copy of the data is eventually identical to the leader.
                        </p>
                        <p>
                            This is the most widely used approach: PostgreSQL, MySQL, MongoDB, Kafka, and most relational databases use some form of it.
                        </p>

                        <h3>Synchronous vs. Asynchronous Replication</h3>
                        <p>
                            The replication can be <em>synchronous</em> (the leader waits for the follower to acknowledge before confirming the write to the client) or <em>asynchronous</em> (the leader confirms immediately and replicates in the background). In practice, most setups are <em>semi-synchronous</em>: one follower is kept synchronous as a durability guarantee (if the leader fails, the synchronous follower has an up-to-date copy), while the rest are asynchronous. Fully synchronous replication is rare because a single unavailable follower would block all writes.
                        </p>

                        <h3>Setting Up New Followers</h3>
                        <p>
                            You can't simply copy files from the leader — clients are constantly writing to the database, so the copy would be different files at different points in time. The standard procedure is: take a consistent snapshot of the leader's data (without locking), copy it to the new follower, then connect the follower to the leader and replay all the replication log entries that occurred since the snapshot, identified by the log's position (<em>log sequence number</em> in PostgreSQL, <em>binlog coordinates</em> in MySQL, or a GTID).
                        </p>
                        <p>
                            A modern variant, pioneered by systems like WarpStream and Confluent Freight, uses object storage (S3) as the shared data layer — <em>zero-disk architecture</em> (ZDA). There is no local disk replication between nodes; instead, all data is written to object storage, and "followers" are stateless compute nodes that pull from S3. This eliminates replication lag for durability at the cost of higher read latency (object storage is slower than local disk).
                        </p>

                        <h3>Failover: The Three Steps and Their Failure Modes</h3>
                        <p>
                            When the leader fails, a new one must be elected. The process has three stages: <strong>detect the failure</strong> (typically a timeout — but how long? Too short causes unnecessary failovers; too long means prolonged unavailability), <strong>elect a new leader</strong> (usually the most up-to-date follower, determined by consensus), and <strong>reconfigure the system</strong> (all clients and followers must be pointed to the new leader).
                        </p>
                        <p>
                            Failover is full of dangerous edge cases. A new leader may not have received all writes from the old leader — if the old leader comes back and they are discarded, client-visible data is lost. In GitHub's 2012 incident, a promoted MySQL follower had fallen behind; when it became leader, its auto-increment counters were lower than those the old leader had already used. New rows were assigned IDs that conflicted with IDs in a Redis cache that was still serving the old data — causing users to see each other's private information.
                        </p>
                        <p>
                            The <em>split-brain</em> problem occurs when two nodes both believe they are the leader. If both accept writes, the data diverges with no mechanism to reconcile. The standard mitigation is <em>STONITH</em> (Shoot The Other Node In The Head) — the new leader sends a signal to forcibly shut down the old leader before accepting writes. But this itself can fail, and configuring it safely requires careful operational discipline.
                        </p>

                        {/* ── Replication Log Types ── */}
                        <h2>Replication Log Types</h2>
                        <p>
                            How does the leader communicate its writes to followers? Four main approaches have been used:
                        </p>
                        <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Type</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>How it works</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Problems</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Verdict</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {replicationLogTypes.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.type}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.how}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.problems}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{row.verdict}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p>
                            <strong>Logical replication</strong> is the current best practice. Because it is decoupled from the storage engine's internal format, followers can run a different version of the database software — enabling zero-downtime upgrades via rolling upgrades. Logical replication logs are also the foundation for <em>change data capture (CDC)</em>: streaming database changes to derived systems like Elasticsearch, data warehouses, or caches as they happen.
                        </p>

                        {/* ── Replication Lag ── */}
                        <h2>Replication Lag and Consistency Anomalies</h2>
                        <p>
                            When a leader processes a write and confirms it to the client, but the followers haven't yet applied that write, the system is in a state of <em>replication lag</em>. Under normal operation, lag is a few milliseconds. Under heavy load or network issues, it can grow to minutes. The three classic anomalies that emerge from lag:
                        </p>

                        <div style={{ display: 'grid', gap: '1rem', margin: '2rem 0' }}>
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ fontWeight: 700, color: accentColor, marginBottom: '0.5rem' }}>1 · Read-your-writes violation</div>
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                    User submits a form; the write goes to the leader. They immediately reload the page; the read goes to a follower that hasn't yet received the write. The user sees their submission disappear. Solution: always read the user's own data from the leader, or track the user's last write timestamp and refuse to serve reads from replicas that are behind that timestamp.
                                </p>
                            </div>
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ fontWeight: 700, color: accentColor, marginBottom: '0.5rem' }}>2 · Monotonic reads violation</div>
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                    User refreshes a page twice; the first request goes to a replica with low lag (shows a comment), the second to a replica with high lag (the comment disappears). Time appears to run backward. Solution: ensure each user always reads from the same replica — route by hashing the user ID, not randomly.
                                </p>
                            </div>
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ fontWeight: 700, color: accentColor, marginBottom: '0.5rem' }}>3 · Consistent prefix reads violation</div>
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                    In a sharded database, Mr. Poons asks "How far into the future can you see?" and Mrs. Cake answers "About ten seconds." An observer reading from different shards may see Mrs. Cake's answer before Mr. Poons's question — as if she answered before being asked. Solution: write causally related operations to the same shard, or use causal-dependency tracking algorithms.
                                </p>
                            </div>
                        </div>

                        {/* ── Consistency Models ── */}
                        <h2>Consistency Models: A Spectrum</h2>
                        <p>
                            The three anomalies above are each addressed by a named consistency model. Together with eventual consistency and linearizability, they form a spectrum from weakest to strongest:
                        </p>
                        <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Model</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Guarantee</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Strength</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>When it's enough</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {consistencyModels.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.model}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.guarantee}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{row.strength}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.whenEnough}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, margin: '2rem 0' }}>
                            <strong>The NewSQL insight:</strong> the NoSQL movement of the 2010s claimed that strong consistency limits scalability and that large-scale systems must embrace eventual consistency. Since then, systems like Google Spanner, CockroachDB, and YugabyteDB have demonstrated that you can have linearizable, ACID-transactional distributed databases with competitive performance. The trade-off remains, but it is less stark than it once appeared.
                        </div>

                        {/* ── Multi-Leader ── */}
                        <h2>Multi-Leader Replication</h2>
                        <p>
                            Multi-leader replication (also called <em>active/active</em> or <em>bidirectional</em> replication) allows more than one node to accept writes. Each leader simultaneously acts as a follower to the other leaders. The primary motivation: in a single-leader setup, all writes must cross the network to reach the leader; in a geo-distributed system, this adds significant latency and creates a write-availability dependency on a single region.
                        </p>
                        <p>
                            In a multi-leader geo-distributed setup, each data centre has a leader. Within each data centre, standard leader/follower replication is used. Between data centres, each region's leader asynchronously replicates changes to the leaders of the other regions — hiding inter-region latency from the write path entirely.
                        </p>

                        <h3>When Multi-Leader Makes Sense</h3>
                        <p>
                            Multi-leader replication is appropriate in three main scenarios. <strong>Geo-distributed server systems</strong>: MySQL, Oracle, SQL Server, and YugabyteDB support multi-leader as an external add-on or built-in feature. <strong>Offline-first / local-first software</strong>: your phone's calendar app is a multi-leader system — the device is a "region," offline writes are accepted, and sync happens when connectivity is restored. Tools like PouchDB/CouchDB, Automerge, and Yjs implement this pattern. <strong>Real-time collaborative editing</strong>: Google Docs, Figma, and Linear treat each open browser tab as a leader — changes are broadcast immediately without waiting for a server round-trip, then reconciled asynchronously. The library implementing this is called a <em>sync engine</em>.
                        </p>

                        <h3>Multi-Leader Topologies</h3>
                        <p>
                            With multiple leaders, writes must propagate across all of them. The communication paths form a <em>replication topology</em>. A <em>circular topology</em> passes writes from node to node around a ring; a <em>star topology</em> routes all writes through a central root node; an <em>all-to-all topology</em> sends each write directly to every other leader. Circular and star topologies are more fragile — a single node failure can interrupt the replication chain. All-to-all is more resilient but can cause write ordering issues when faster network links cause update messages to "overtake" the inserts they depend on. Addressing this requires <em>version vectors</em> to track causal ordering.
                        </p>

                        <h3>Dealing with Write Conflicts</h3>
                        <p>
                            The fundamental challenge of multi-leader replication: if two leaders accept concurrent writes to the same record, a <em>conflict</em> arises. This problem does not exist in single-leader replication because the total order of writes is enforced by the leader. Here are the main resolution strategies:
                        </p>
                        <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Strategy</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>How it works</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Trade-off</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Used in</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {conflictResolutionStrategies.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.strategy}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.howItWorks}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.tradeoff}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.usedIn}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* ── CRDTs — Reviewer/Engineer only ── */}
                        {(audience === 'Reviewer' || audience === 'Engineer') && (
                            <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, margin: '2rem 0' }}>
                                <strong>CRDTs vs. Operational Transformation:</strong> Both achieve automatic conflict-free merging but with different mechanisms. OT tracks the <em>index</em> at which operations occur and transforms indices to account for concurrent operations — used by Google Docs. CRDTs assign each element a stable unique ID (not a mutable index) and use that ID to determine insertion/deletion positions — used by Riak, Redis Enterprise, Automerge. OT is older and more mature for text; CRDTs are theoretically cleaner and more general. Combining their advantages is an active research area.
                            </div>
                        )}

                        {/* ── Leaderless ── */}
                        <h2>Leaderless Replication (Dynamo-Style)</h2>
                        <p>
                            Leaderless replication abandons the concept of a leader entirely. Any replica can accept writes directly from clients. Amazon's internal <em>Dynamo</em> system pioneered this approach in 2007; Riak, Cassandra, and ScyllaDB are the major open-source implementations (collectively called "Dynamo-style" databases). Note: DynamoDB is a different product from AWS that uses single-leader replication — confusingly named.
                        </p>

                        <h3>Quorum Reads and Writes</h3>
                        <p>
                            In a leaderless system, writes are sent to all <em>n</em> replicas in parallel. The write is considered successful when <em>w</em> replicas acknowledge it. Reads are sent to all <em>n</em> replicas; the client waits for <em>r</em> responses and uses the one with the highest version number (timestamp). As long as <em>w + r &gt; n</em>, the sets of nodes written to and read from must overlap by at least one node, so reads are guaranteed to see the most recent write.
                        </p>

                        {/* Quorum table */}
                        <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>n, w, r</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Can tolerate</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Notes</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {quorumMath.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'monospace' }}>{row.scenario}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.canTolerate}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.notes}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p>
                            You may also deliberately set <em>w + r ≤ n</em> to allow lower latency at the cost of stale reads — useful in high-throughput, availability-first workloads. When a large-scale network interruption prevents quorum formation, some databases offer a <em>sloppy quorum</em> option: any reachable replica can accept writes, even if it's not one of the usual <em>n</em> for that key. This improves write availability at the cost of weakening the quorum freshness guarantee. When the unavailable nodes return, a <em>hinted handoff</em> transfers the stored writes to the correct replicas.
                        </p>

                        <h3>Catching Up on Missed Writes</h3>
                        <p>
                            When a node comes back online after a failure, it needs to catch up on writes it missed. Dynamo-style databases use three mechanisms. <strong>Read repair</strong>: when a client reads from multiple replicas and detects that one returned a stale value, it writes the newer value back to that replica. Works well for frequently-read keys. <strong>Hinted handoff</strong>: replicas that temporarily stored writes for an unavailable node forward those writes when the node recovers, then delete the hints. Handles infrequently-read keys. <strong>Anti-entropy</strong>: a background process that continuously compares replicas and copies any missing data between them — does not copy writes in any particular order and may have significant delay.
                        </p>

                        <h3>Limitations of Quorum Consistency</h3>
                        <p>
                            Even with <em>w + r &gt; n</em>, quorum consistency has important edge cases that prevent it from being a strong guarantee: a node carrying a new value may fail and be restored from an old replica (reducing the count of up-to-date nodes below <em>w</em>); a rebalancing operation in progress can cause read and write quorums to no longer overlap; a write that succeeded on fewer than <em>w</em> replicas before an error is not rolled back on the replicas where it did succeed, causing inconsistency. Dynamo-style databases are fundamentally optimised for availability and eventual consistency — the n/w/r parameters tune the probability of reading stale data, not eliminate it.
                        </p>

                        {/* ── Version Vectors — Reviewer/Engineer only ── */}
                        {(audience === 'Reviewer' || audience === 'Engineer') && (
                            <>
                                <h2>Detecting Concurrent Writes: Version Vectors</h2>
                                <p>
                                    To resolve conflicts correctly, the system must distinguish between "A happened before B" (B can safely overwrite A) and "A and B are concurrent" (they must be merged). Two operations are <em>concurrent</em> if neither knows about the other — this is independent of whether they literally happened at the same time (clocks can't be trusted; see Ch.9).
                                </p>
                                <p>
                                    The algorithm: each server maintains a <em>version number</em> per key, incremented on every write. Clients must <strong>read before writing</strong> — a write must include the version number from the prior read. The server uses this to determine: values with version numbers at or below the submitted version can be overwritten (they've been "seen" by this write); values with higher version numbers must be kept as siblings (they're concurrent). Clients receive all siblings when reading and must merge them before writing.
                                </p>
                                <p>
                                    With multiple replicas, a single version number is insufficient. Each replica maintains its own version number per key. The collection of all per-replica version numbers is a <em>version vector</em> (also called <em>dotted version vector</em> in Riak 2.0, distinct from but related to the older <em>vector clock</em>). Version vectors are sent from replicas to clients on reads and must be sent back to the database on writes — allowing the system to correctly identify which values can be merged and which are concurrent.
                                </p>
                            </>
                        )}

                        {/* ── Leaderless vs Single-Leader Performance ── */}
                        <h2>Single-Leader vs. Leaderless: Performance Trade-offs</h2>
                        <p>
                            Single-leader replication can provide strong consistency and ACID transactions, but has three performance liabilities: read throughput is bounded by leader capacity; leader failure causes downtime during failover; and the system is sensitive to leader performance degradation (a slow leader immediately affects all users). Leaderless systems are more resilient because there is no failover and requests go to multiple replicas in parallel — one slow replica has minimal impact since the client uses the fastest responses (<em>request hedging</em>). This significantly reduces tail latency. However, leaderless systems have their own performance costs: larger quorums increase the chance of hitting a slow replica; the hinted handoff process creates additional load on recovering nodes; and large-scale network interruptions may prevent quorum formation entirely.
                        </p>

                        {/* ── Mental Models ── */}
                        <h2>Six Mental Models for Replication</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', margin: '2rem 0' }}>
                            {mentalModels.map((item, i) => (
                                <div key={i} className="glass-panel" style={{ padding: '1.5rem' }}>
                                    <div style={{ fontWeight: 700, color: accentColor, marginBottom: '0.75rem', fontSize: '0.95rem' }}>
                                        {String(i + 1).padStart(2, '0')} · {item.label}
                                    </div>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                                        {item.detail}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* ── Series footer ── */}
                        <div className="glass-panel" style={{ padding: '2rem', marginTop: '3rem', textAlign: 'center' }}>
                            <p style={{ margin: '0 0 1rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                Part of the <strong style={{ color: accentColor }}>Designing Data-Intensive Applications</strong> series
                            </p>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                {[
                                    { slug: 'ddia-ch1-trade-offs', label: 'Ch.1 · Trade-offs' },
                                    { slug: 'ddia-ch2-data-models', label: 'Ch.2 · Nonfunctional Req.' },
                                    { slug: 'ddia-ch3-data-models-query', label: 'Ch.3 · Data Models' },
                                    { slug: 'ddia-ch4-storage-retrieval', label: 'Ch.4 · Storage' },
                                    { slug: 'ddia-ch5-encoding-evolution', label: 'Ch.5 · Encoding' },
                                ].map(link => (
                                    <Link
                                        key={link.slug}
                                        href={`/knowledge/${link.slug}`}
                                        style={{ color: accentColor, textDecoration: 'none', fontSize: '0.875rem', padding: '0.4rem 0.9rem', border: `1px solid ${accentColor}44`, borderRadius: '6px' }}
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* ── Prev / Next nav ── */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem', gap: '1rem', flexWrap: 'wrap' }}>
                            <Link
                                href="/knowledge/ddia-ch5-encoding-evolution"
                                style={{ color: accentColor, textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                            >
                                ← Ch.5 · Encoding and Evolution
                            </Link>
                            <Link
                                href="/knowledge"
                                style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}
                            >
                                Back to Knowledge Hub →
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </main>
    );
}
