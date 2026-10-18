'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh10ConsensusConsistency() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const linearizabilityExamples = [
        {
            useCase: 'Distributed Locks and Leader Election',
            why: 'Only one node must hold the lock or be the leader at a time. Requires linearizable compare-and-set (CAS) — "set this value only if it is currently X." Linearizability ensures the CAS is atomic across all replicas.',
            systems: 'ZooKeeper, etcd (Raft-based), Apache Curator',
        },
        {
            useCase: 'Uniqueness Constraints',
            why: 'Username or email uniqueness across concurrent registrations. Two concurrent requests to register the same username must result in exactly one succeeding. Requires linearizable writes.',
            systems: 'PostgreSQL serializable isolation, single-leader database with uniqueness constraint',
        },
        {
            useCase: 'Cross-Channel Timing Dependencies',
            why: 'User sets account private on device A, then uploads photo on device B. Photo service must see the "private" setting before allowing the photo. Without linearizability (using Lamport clocks instead), the photo may be uploaded as public.',
            systems: 'Single database with linearizable reads, or Spanner TrueTime',
        },
    ];

    const linearizabilityImplementations = [
        {
            approach: 'Single-leader replication (reads from leader)',
            canBeLinearizable: '✓ Potentially — reads and writes through single leader, using synchronous replication',
            caveat: 'Not linearizable by default — reads from followers see stale data. Leader must not have concurrent election. Concurrency bugs or failover can break linearizability.',
        },
        {
            approach: 'Multi-leader replication',
            canBeLinearizable: '❌ Not linearizable',
            caveat: 'Multiple leaders can accept concurrent writes and replicate asynchronously. No single source of truth. Conflicts require resolution, breaking the recency guarantee.',
        },
        {
            approach: 'Leaderless replication (Dynamo-style)',
            canBeLinearizable: '❌ Probably not linearizable',
            caveat: 'Even with w + r > n quorums, linearizability is not guaranteed due to timing (a node may return a stale value if it hasn\'t received the latest write yet). Sloppy quorums and hinted handoff explicitly break linearizability.',
        },
        {
            approach: 'Consensus algorithms (Raft, Paxos, Zab)',
            canBeLinearizable: '✓ Linearizable',
            caveat: 'Designed specifically to provide linearizable operations with fault tolerance. Used in ZooKeeper, etcd, CockroachDB, YugabyteDB. Performance cost is real — every write requires majority acknowledgment.',
        },
    ];

    const capTable = [
        {
            choice: 'Consistent (CP)',
            description: 'When a partition occurs, the system refuses to serve requests rather than risk returning stale data. Sacrifices availability for consistency.',
            examples: 'ZooKeeper, etcd, HBase, MongoDB (single-leader with read concern: majority)',
            tradeoff: 'Returns errors or timeouts to clients during partition. High availability SLAs are hard to meet.',
        },
        {
            choice: 'Available (AP)',
            description: 'When a partition occurs, the system continues serving requests from all nodes, potentially returning stale or conflicting data. Sacrifices consistency for availability.',
            examples: 'Cassandra, DynamoDB, CouchDB, Riak (with eventual consistency)',
            tradeoff: 'Returns potentially stale reads during partition. Concurrent writes may conflict and require resolution.',
        },
    ];

    const consensusForms = [
        {
            form: 'Single-value consensus',
            description: 'Get multiple nodes to agree on a single value. Used for leader election, lock acquisition, atomic compare-and-set operations. Once decided, the value cannot change.',
            properties: 'Uniform agreement (no two nodes decide differently), Integrity (once decided, cannot change), Validity (decided value was proposed), Termination (every non-crashed node eventually decides)',
        },
        {
            form: 'Total order broadcast (shared log)',
            description: 'A shared append-only log where every node reads the same sequence of entries in the same order. Multiple nodes can propose entries; all nodes see the same ordering.',
            properties: 'Eventual append (proposed values are eventually delivered), Reliable delivery (no entries lost), Append-only (immutable once read), Agreement (all nodes see same sequence)',
        },
        {
            form: 'Atomic commitment (2PC)',
            description: 'All participants in a distributed transaction must agree to commit or abort. A single abort vote forces all to abort. Used in distributed and cross-shard transactions.',
            properties: 'Uniform agreement (no node commits while another aborts), Integrity (once committed, cannot abort), Validity (commit requires all votes to commit), Termination (eventually all commit or abort)',
        },
    ];

    const logicalClocks = [
        {
            type: 'Lamport Clock',
            mechanism: 'Single counter. Each node increments on every operation. When a message is received, counter = max(local, received) + 1. Pair: (counter, node_id) for uniqueness.',
            ordering: 'Total order consistent with causality: if A happened-before B, then timestamp(A) < timestamp(B)',
            limitation: 'Cannot detect concurrency: if two events have different counters, you can\'t tell if they are causally related or truly concurrent. Counter-intuitive: higher counter doesn\'t mean later in real time.',
            usedIn: 'Transaction IDs in MVCC databases, event ordering in distributed logs',
        },
        {
            type: 'Hybrid Logical Clock (HLC)',
            mechanism: 'Combines physical time with Lamport-style logical component. Moves forward with the physical clock; increments the logical component when physical time matches. Result: approximately physical time + causal ordering.',
            ordering: 'Total order consistent with causality + approximately reflects physical time',
            limitation: 'Slightly more complex. Ordering still not linearizable (can\'t detect if two events were truly concurrent).',
            usedIn: 'CockroachDB, YugabyteDB, MongoDB MVCC',
        },
        {
            type: 'Vector Clock',
            mechanism: 'One counter per node, stored with every write. If write A has higher counter than B on one node and lower on another, A and B are concurrent. If A strictly dominates B on all nodes, A happened after B.',
            ordering: 'Partial order — correctly identifies causality AND concurrency',
            limitation: 'Size proportional to number of nodes. Expensive to propagate and compare.',
            usedIn: 'Dynamo-style conflict detection (version vectors), Git commits (implicitly)',
        },
    ];

    const mentalModels = [
        {
            title: 'Linearizability ≠ Serializability',
            body: 'Linearizability is a recency guarantee for individual objects (reads return the most recently written value). Serializability is an isolation guarantee for multi-object transactions (equivalent to serial execution). A system can be serializable but not linearizable (snapshot isolation), or linearizable but not serializable (single-object atomic writes). Strict serializability = both.',
        },
        {
            title: 'CAP is About Partitions, Not Design Tradeoffs',
            body: 'CAP\'s insight is narrow: when a network partition occurs, you must choose between consistency (refuse requests) and availability (serve potentially stale data). During normal operation, you can have both. "PACELC" captures the broader tradeoff: Partition → C or A; Else → Latency or Consistency.',
        },
        {
            title: 'Consensus = Total Order Broadcast = Linearizable CAS',
            body: 'These three abstractions are equivalent — you can implement any one from any other. Single-leader replication (without consensus for failover) is NOT equivalent — it stops being total-order-broadcast-like when the leader changes. Consensus algorithms solve this by making leader election itself a consensus operation.',
        },
        {
            title: 'Lamport Clocks Are Not Enough for Linearizability',
            body: 'A Lamport clock gives you total ordering consistent with causality, but not linearizability. For linearizability you need to know whether all other nodes have seen a particular write. Lamport clocks can only tell you what events a single node has observed. You need a linearizable single-node ID generator (or Spanner-style TrueTime) for true linearizable IDs.',
        },
        {
            title: 'Linearizability Has a Real Performance Cost',
            body: 'Linearizable reads and writes require at least one round trip to a majority of nodes. Attiya & Welch proved that in a network with variable delays, the response time of linearizable operations must be at least proportional to the delay uncertainty. You cannot have both low latency and linearizability on high-latency networks.',
        },
        {
            title: 'FLP ≠ Consensus is Impossible',
            body: 'The FLP impossibility result says a deterministic consensus algorithm cannot always terminate in an asynchronous system (one that cannot use timeouts). In practice, systems use timeouts and randomization to work around FLP. The result matters theoretically but rarely constrains practical systems — it just means you can\'t have a protocol that both never blocks AND always terminates.',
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
                            }}>DDIA · Ch.10</span>
                            <span style={{
                                background: 'var(--glass-bg)',
                                color: 'var(--text-muted)',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.8rem',
                            }}>28 min read</span>
                        </div>

                        <h1 className="hero-headline" style={{ marginBottom: '1.5rem' }}>
                            Consistency and Consensus: The Strongest Guarantees in Distributed Systems
                        </h1>

                        {audience === 'Layman' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                When multiple computers all store copies of the same data, how do you ensure they all agree? What happens when the network connection between them breaks? This chapter digs into the strongest possible guarantees a distributed system can make — and the real costs of making them. Some are provably impossible without sacrificing either speed or availability.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Ch.10 of DDIA 2nd ed. covers linearizability (recency guarantee for single objects), its use cases (locks, uniqueness constraints, cross-channel ordering), CAP theorem, the performance cost of linearizability (Attiya-Welch bound), logical and hybrid logical clocks (Lamport, HLC, vector clocks), linearizable ID generators, and consensus in its forms: single-value consensus, total order broadcast, and atomic commitment. Consensus algorithms (Raft, Paxos, Zab) and the FLP impossibility result are discussed.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Linearizability: register model, recency guarantee, CAS atomicity, compare-and-set as consensus; linearizability vs. serializability distinction; CAP theorem (CP vs AP, PACELC); cost of linearizability (Attiya-Welch: response time ≥ delay uncertainty); implementing linearizable storage (single-leader/consensus yes; multi-leader/leaderless no); ID generators (sharded, pre-allocated blocks, UUIDs, wall-clock-made-unique, Snowflake/ULID); Lamport clocks, hybrid logical clocks (CockroachDB), vector clocks; linearizable ID generators (TiDB timestamp oracle, Spanner TrueTime commit-wait); consensus forms equivalence (single-value CAS ↔ total order broadcast ↔ atomic commit); consensus properties (uniform agreement, integrity, validity, termination); FLP impossibility; Raft/Paxos/Zab; 2PC atomic commit.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Linearizability */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Linearizability: The Recency Guarantee
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Linearizability (also called atomic consistency, strong consistency, or external consistency) is the strongest single-object consistency model. Its guarantee is simple: after a write completes, all subsequent reads must return the written value — from any node, from any client, anywhere in the system.
                        </p>
                        <p style={{ marginBottom: '1rem' }}>
                            More formally: a system is linearizable if operations appear to have been executed atomically on a single copy of the data at some point between their invocation and response. The system behaves as if there is a single, shared register, and every read returns the value of the most recently committed write.
                        </p>
                        <p>
                            Crucially, linearizability is a <em>recency guarantee</em>, not a transaction isolation guarantee. It applies to individual operations on individual objects. It says nothing about multi-object consistency — that is the domain of serializability.
                        </p>
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2.5rem', background: `${accentColor}08` }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>Linearizability vs. Serializability</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <p style={{ color: accentColor, fontWeight: 600, margin: '0 0 0.35rem', fontSize: '0.9rem' }}>Linearizability</p>
                                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.88rem', lineHeight: 1.6 }}>Single-object recency guarantee. Reads return the most recently written value. Time-based: there is a real-time ordering of operations. Does not concern transactions or multi-object consistency.</p>
                            </div>
                            <div>
                                <p style={{ color: '#6366f1', fontWeight: 600, margin: '0 0 0.35rem', fontSize: '0.9rem' }}>Serializability</p>
                                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.88rem', lineHeight: 1.6 }}>Multi-object isolation guarantee. Transactions appear to execute one at a time in some serial order. Order does not have to match real time — snapshot isolation satisfies serializability but not linearizability (stale reads are allowed).</p>
                            </div>
                        </div>
                        <p style={{ color: 'var(--text-muted)', margin: '1rem 0 0', fontSize: '0.85rem' }}>
                            <strong>Strict serializability</strong> = linearizability + serializability. Both recency and transaction isolation guaranteed. This is what PostgreSQL provides with serializable isolation on a single node.
                        </p>
                    </div>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        When Linearizability Is Required
                    </h3>
                    <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
                        {linearizabilityExamples.map((item) => (
                            <div key={item.useCase} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h4 style={{ margin: '0 0 0.5rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{item.useCase}</h4>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.5rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{item.why}</p>
                                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.82rem' }}><strong>Systems: </strong>{item.systems}</p>
                            </div>
                        ))}
                    </div>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        Which Replication Schemes Are Linearizable?
                    </h3>
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Replication Approach', 'Linearizable?', 'Caveat'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {linearizabilityImplementations.map((row, i) => (
                                    <tr key={row.approach} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{row.approach}</td>
                                        <td style={{ padding: '0.875rem 1rem', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>{row.canBeLinearizable}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{row.caveat}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* CAP Theorem */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        The CAP Theorem
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            The CAP theorem states: a distributed system cannot simultaneously provide more than two of the following three guarantees — Consistency (linearizability), Availability (every request receives a response), and Partition tolerance (the system continues to operate when network partitions occur).
                        </p>
                        <p style={{ marginBottom: '1rem' }}>
                            In practice, network partitions are not optional — any distributed system deployed across multiple machines or datacenters must handle them. The real choice is not "which two of three" but rather: when a partition occurs, do you sacrifice consistency or availability?
                        </p>
                        <p>
                            CAP is often overstated. During normal operation (no partition), you don't have to choose — you can have both consistency and availability. The choice only matters during the relatively rare event of a partition. "PACELC" extends CAP: even in the absence of a partition (Else), there is a tradeoff between Latency and Consistency.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {capTable.map((choice) => (
                            <div key={choice.choice} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${choice.choice === 'Consistent (CP)' ? accentColor : '#10b981'}` }}>
                                <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{choice.choice}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.75rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{choice.description}</p>
                                <p style={{ color: 'var(--text-muted)', margin: '0 0 0.5rem', fontSize: '0.82rem' }}><strong>Examples: </strong>{choice.examples}</p>
                                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.82rem' }}><strong>Tradeoff: </strong>{choice.tradeoff}</p>
                            </div>
                        ))}
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid #f59e0b`, marginBottom: '2.5rem' }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>The Cost of Linearizability</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            Attiya and Welch (1994) proved that in a network with variable message delays, the response time of any linearizable read or write is at least proportional to the uncertainty in the message delay. In high-latency or variable-latency networks (like multi-datacenter deployments), linearizability has a real and unavoidable latency cost. This is not an engineering failure — it is a mathematical lower bound. Systems like Spanner accept this cost and design around it (commit-wait); others (Cassandra, DynamoDB) sacrifice linearizability for lower latency.
                        </p>
                    </div>
                </div>
            </section>

            {/* Logical Clocks and ID Generators */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Logical Clocks and Distributed ID Generators
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Physical clocks are unreliable for ordering events in distributed systems. Logical clocks solve the ordering problem without requiring accurate physical time — they track the relative order of events (causality) without measuring elapsed time.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {logicalClocks.map((clock) => (
                            <div key={clock.type} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{clock.type}</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>MECHANISM</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.88rem', lineHeight: 1.5 }}>{clock.mechanism}</p>
                                    </div>
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>ORDERING</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.88rem', lineHeight: 1.5 }}>{clock.ordering}</p>
                                    </div>
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>LIMITATION</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.88rem', lineHeight: 1.5 }}>{clock.limitation}</p>
                                    </div>
                                </div>
                                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.82rem' }}><strong>Used in: </strong>{clock.usedIn}</p>
                            </div>
                        ))}
                    </div>

                    {(audience === 'Reviewer' || audience === 'Engineer') && (
                        <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2rem', background: `${accentColor}08` }}>
                            <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>Linearizable ID Generators</p>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                                Lamport clocks guarantee causal ordering but not linearizability — a node's counter only reflects events it has seen. A true linearizable ID generator requires a single point of coordination: a node that atomically increments a counter. TiDB/TiKV calls this a "timestamp oracle" (inspired by Google Percolator). The oracle is replicated for fault tolerance using single-leader replication. To avoid a disk write on every request, it persists batches of IDs ahead of time. Alternative: Spanner's TrueTime commit-wait achieves linearizable IDs without a central node — by waiting for clock uncertainty intervals to pass before assigning timestamps, ensuring no future transaction will receive a smaller timestamp.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Consensus */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Consensus: The Fundamental Problem
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Consensus is the problem of getting multiple nodes in a distributed system to agree on a single value. It is one of the most important and difficult problems in distributed computing. Many distributed systems problems — leader election, distributed locking, uniqueness constraints, atomic commit — are all instances of consensus in disguise.
                        </p>
                        <p>
                            The three forms of consensus are mathematically equivalent: if you can solve any one, you can solve the others.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {consensusForms.map((form, i) => (
                            <div key={form.form} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${[accentColor, '#6366f1', '#10b981'][i]}` }}>
                                <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{form.form}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.75rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{form.description}</p>
                                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}><strong>Properties: </strong>{form.properties}</p>
                            </div>
                        ))}
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid #f87171`, marginBottom: '2.5rem' }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>FLP Impossibility</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            Fischer, Lynch, and Paterson (1985) proved that in a purely asynchronous system (no timeouts or clocks), no deterministic consensus algorithm can always terminate if even one node might crash. This is often misquoted as "consensus is impossible" — but the operative word is "always." FLP doesn't say consensus can't usually be reached; it says you can't guarantee it always terminates in a timing-free model. In practice, systems use timeouts (to suspect crashed nodes) and randomization to work around FLP, making consensus practical if not theoretically guaranteed to terminate in all adversarial scenarios.
                        </p>
                    </div>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        Consensus Algorithms in Practice
                    </h3>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            The best-known consensus algorithms for crash-recovery (non-Byzantine) systems are Viewstamped Replication, Paxos, Raft, and Zab. These algorithms are similar in their guarantees but differ in their protocols. Most modern production systems use Raft (etcd, CockroachDB, TiKV, Consul) because its design was specifically optimized for understandability.
                        </p>
                        <p>
                            A consensus algorithm requires a majority (quorum) of nodes to make a decision. With 3 nodes, 1 can be faulty. With 5 nodes, 2 can be faulty. Safety properties (agreement, integrity, validity) are always maintained — even with a minority of failures. The liveness property (termination) may fail if more than half the nodes are unavailable, but the system will not make incorrect decisions: it simply stops until a majority is reachable again.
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

            {/* Series Footer */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div className="glass-panel article-content" style={{ padding: '2rem', textAlign: 'center', background: `${accentColor}08`, border: `1px solid ${accentColor}22` }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)', letterSpacing: '0.05em' }}>DESIGNING DATA-INTENSIVE APPLICATIONS · 2ND EDITION</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>
                            This article is part of an ongoing series distilling DDIA 2nd ed. into structured, audience-aware reading notes. The series covers storage engines, replication, sharding, transactions, distributed systems, and stream processing.
                        </p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
                        <Link href="/knowledge/ddia-ch9-distributed-trouble" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem', transition: 'border-color 0.2s' }}>
                            ← Ch.9: The Trouble with Distributed Systems
                        </Link>
                        <Link href="/knowledge/ddia-ch11-batch-processing" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem', transition: 'border-color 0.2s' }}>
                            Ch.11: Batch Processing →
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
