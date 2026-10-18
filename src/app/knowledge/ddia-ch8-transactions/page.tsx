'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh8Transactions() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const isolationLevels = [
        {
            level: 'Read Uncommitted',
            guarantee: 'No protection — transactions can read uncommitted writes from other transactions',
            preventsAnomaly: 'Nothing',
            allows: 'Dirty reads, dirty writes, lost updates, read skew, write skew, phantoms',
            usedIn: 'Rarely used; some legacy systems for read performance',
        },
        {
            level: 'Read Committed',
            guarantee: 'Only read committed data; only overwrite committed data',
            preventsAnomaly: 'Dirty reads, dirty writes',
            allows: 'Lost updates, read skew (non-repeatable reads), write skew, phantoms',
            usedIn: 'Default in PostgreSQL, Oracle, SQL Server, DB2',
        },
        {
            level: 'Snapshot Isolation (Repeatable Read)',
            guarantee: 'Each transaction sees a consistent snapshot of the database as of its start time (MVCC)',
            preventsAnomaly: 'Dirty reads, dirty writes, read skew',
            allows: 'Lost updates (some DBs detect), write skew, phantoms in read-write transactions',
            usedIn: 'PostgreSQL (as "repeatable read"), Oracle (as "serializable"), SQL Server, MySQL InnoDB',
        },
        {
            level: 'Serializable',
            guarantee: 'All transactions appear to have executed one at a time in some serial order',
            preventsAnomaly: 'All anomalies — dirty reads, dirty writes, lost updates, read skew, write skew, phantoms',
            allows: 'Nothing — strongest isolation level',
            usedIn: 'PostgreSQL (SSI), MySQL InnoDB (2PL), VoltDB/H-Store (serial execution), IBM Db2',
        },
    ];

    const writeAnomalies = [
        {
            anomaly: 'Dirty Write',
            description: 'Transaction B overwrites a value that transaction A has written but not yet committed. A then aborts, leaving B\'s state inconsistent.',
            example: 'Two users simultaneously try to buy the same item — both read "available," both update "sold to X" — one overwrites the other.',
            prevented: 'Read Committed',
            solution: 'Hold a row-level lock on writes until commit/abort',
        },
        {
            anomaly: 'Dirty Read',
            description: 'Transaction B reads data written by transaction A before A commits. If A aborts, B has seen invalid data that was rolled back.',
            example: 'Reading a bank balance mid-transfer — seeing $0 while money is in-flight between two accounts.',
            prevented: 'Read Committed',
            solution: 'Database keeps the old committed value; reads see the old value until commit',
        },
        {
            anomaly: 'Lost Update',
            description: 'Two concurrent read-modify-write cycles — the second overwrites the first without seeing it. One update is silently discarded.',
            example: 'Two processes both read a counter at value 5, both add 1, both write 6 — one increment is lost.',
            prevented: 'Snapshot Isolation (with detection) or Serializable',
            solution: 'Atomic operations, explicit locking (SELECT FOR UPDATE), or automatic detection + abort',
        },
        {
            anomaly: 'Read Skew (Non-repeatable Read)',
            description: 'Transaction reads the same row twice and sees different values because a concurrent transaction committed between the reads.',
            example: 'Backup reading rows one by one — some rows already updated by a concurrent transfer while others are not yet.',
            prevented: 'Snapshot Isolation',
            solution: 'MVCC — transaction reads from a frozen snapshot taken at its start',
        },
        {
            anomaly: 'Write Skew',
            description: 'Two transactions each read the same objects, make a decision based on the read, then write to different objects — violating a multi-object constraint.',
            example: 'Two on-call doctors both check "is another doctor on call?" (both see yes), both go off call — now nobody is on call.',
            prevented: 'Serializable only',
            solution: 'Serializable isolation (SSI, 2PL) or explicit row locking (SELECT FOR UPDATE)',
        },
        {
            anomaly: 'Phantom',
            description: 'A transaction executes a search query, then a concurrent transaction inserts/deletes rows matching that search condition, changing the result of the query.',
            example: 'Checking "no conflicting meeting room booking exists" — another transaction inserts a conflicting booking concurrently.',
            prevented: 'Serializable only (snapshot isolation avoids in read-only queries but not read-write transactions)',
            solution: 'Predicate locks or index-range locks (2PL), SSI detects conflicts at commit time',
        },
    ];

    const serializabilityMechanisms = [
        {
            mechanism: 'Actual Serial Execution',
            howItWorks: 'Execute one transaction at a time on a single thread. Transactions are submitted as stored procedures. No concurrency at all.',
            throughput: '✓ High throughput if transactions fit in RAM and are short. Bottleneck: single CPU core.',
            latency: '✓ Very low latency per transaction (no locking overhead)',
            tradeoffs: 'Requires all data in memory. No interactive multi-statement transactions. Cross-shard transactions are very slow.',
            examples: 'VoltDB/H-Store, Redis (single-threaded), Datomic',
        },
        {
            mechanism: 'Two-Phase Locking (2PL)',
            howItWorks: 'Phase 1 (growing): transactions acquire shared/exclusive locks on objects. Phase 2 (shrinking): release locks only after commit/abort. Writers block both readers and writers.',
            throughput: '❌ Lower — lock contention, deadlocks (detected and aborted), latency spikes',
            latency: '❌ Higher — must wait for all locks; deadlock detection adds overhead',
            tradeoffs: 'Proven, well-understood. Deadlock risk. Shared locks allow concurrent reads. Predicate locks / index-range locks needed for phantoms.',
            examples: 'MySQL InnoDB serializable, IBM Db2 repeatable read, old SQL Server serializable',
        },
        {
            mechanism: 'Serializable Snapshot Isolation (SSI)',
            howItWorks: 'Optimistic: transactions proceed without blocking using MVCC snapshots. At commit time, checks for serialization conflicts (premise violations — stale read assumptions). Aborts if conflict detected.',
            throughput: '✓ Higher — no blocking. Reads never block writes and vice versa.',
            latency: '✓ Low — transactions proceed speculatively; overhead only at commit',
            tradeoffs: 'Abort rate increases under high contention. More recent algorithm (Cahill 2008). Requires tracking read/write dependencies.',
            examples: 'PostgreSQL (since 9.1), CockroachDB, YugabyteDB',
        },
    ];

    const mvccVisibilityRules = [
        'Writes by transactions that were in-progress (not yet committed) when this transaction started are invisible',
        'Writes by transactions with a higher transaction ID than this transaction\'s start snapshot are invisible',
        'Writes by aborted transactions are always invisible (garbage collector removes them later)',
        'All other writes — by committed transactions with IDs lower than this snapshot — are visible',
    ];

    const mentalModels = [
        {
            title: 'Transactions are Safety Nets, Not Performance Killers',
            body: 'The instinct to disable transactions for speed is usually wrong. The real performance enemies are long-running transactions and cross-shard coordination — not transactions themselves. Modern SSI (PostgreSQL) has very low overhead at typical contention levels.',
        },
        {
            title: 'ACID is Not a Spectrum — Isolation Is',
            body: '"We use ACID" often means nothing more than read-committed isolation. The four ACID properties (Atomicity, Consistency, Isolation, Durability) are real, but isolation is the dimension that actually varies. Always ask: which isolation level?',
        },
        {
            title: 'MVCC: Readers and Writers Never Block Each Other',
            body: 'Snapshot isolation\'s key insight: maintain multiple versions of each row, let each transaction read from its own consistent snapshot. Writes create new versions. Garbage collection removes versions no longer visible to any active transaction.',
        },
        {
            title: 'Write Skew is the Hardest Anomaly to Reason About',
            body: 'Unlike lost updates (two writes to the same object), write skew involves two transactions reading the same set of objects and writing to different objects. The constraint violation is invisible to both transactions individually — it emerges from their interaction.',
        },
        {
            title: 'SSI vs 2PL: Optimistic vs Pessimistic Concurrency',
            body: '2PL assumes conflicts will happen and prevents them upfront (pessimistic). SSI assumes conflicts are rare and detects them at commit (optimistic). Under low contention, SSI wins. Under high contention with many aborts, 2PL may be preferable.',
        },
        {
            title: 'Serial Execution is Underrated',
            body: 'VoltDB proved that a single-threaded serializable database can outperform a multi-threaded one under OLTP workloads when data fits in RAM and transactions are short. The coordination overhead of concurrency can exceed its benefits.',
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
                            }}>DDIA · Ch.8</span>
                            <span style={{
                                background: 'var(--glass-bg)',
                                color: 'var(--text-muted)',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.8rem',
                            }}>26 min read</span>
                        </div>

                        <h1 className="hero-headline" style={{ marginBottom: '1.5rem' }}>
                            Transactions: The Safety Net That Makes Concurrent Databases Sane
                        </h1>

                        {audience === 'Layman' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Imagine ten people simultaneously editing the same spreadsheet — numbers flying around, reads and writes overlapping. Without any coordination, you'd end up with nonsense data. Transactions are the database's way of making concurrent operations safe: each transaction is atomic (all or nothing), and isolation levels control how much one transaction can see of another's in-progress work. This article maps out all the ways concurrent database access can go wrong — and how each isolation level fixes them.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Ch.8 of DDIA 2nd ed. is the definitive treatment of transaction isolation: the full taxonomy of anomalies (dirty reads/writes, lost updates, read skew, write skew, phantoms), the four isolation levels, MVCC internals, and the three mechanisms for achieving serializability (serial execution, 2PL, SSI). This distillation covers all the key concepts and tradeoffs without the textbook scaffolding.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                ACID properties, isolation level semantics (read uncommitted → read committed → snapshot isolation → serializable), MVCC visibility rules (inserted_by/deleted_by transaction IDs, garbage collection), lost update prevention (atomic ops, SELECT FOR UPDATE, auto-detection in PostgreSQL/Oracle), write skew characterization (read same objects, write different objects), phantoms and materializing conflicts, and the three serializability mechanisms: serial execution (VoltDB stored procedures), 2PL (shared/exclusive locks, predicate locks), SSI (optimistic, abort on premise violation at commit time).
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ACID Properties */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        What ACID Actually Means
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            ACID is the marketing term for what transactions guarantee, but the definitions are slipperier than they sound. The letter that matters most — and varies the most between databases — is I (Isolation).
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                        {[
                            { letter: 'A', name: 'Atomicity', description: 'A transaction either fully commits (all writes visible) or fully aborts (no writes visible). If the database crashes mid-transaction, it rolls back any partial writes on recovery. The name is unfortunate — "abortability" would be more accurate.', color: '#6366f1' },
                            { letter: 'C', name: 'Consistency', description: 'The database starts in a valid state and ends in a valid state. This is actually a property of the application — the application must define what "valid" means using constraints and invariants. Consistency is not really a database guarantee.', color: '#8b5cf6' },
                            { letter: 'I', name: 'Isolation', description: 'Concurrently executing transactions are isolated from each other — as if they executed serially. The actual isolation level varies significantly (see table below). This is the dimension that really matters for concurrent systems.', color: accentColor },
                            { letter: 'D', name: 'Durability', description: 'Once a transaction commits, its data is safe even if the database crashes immediately after. Achieved via write-ahead logging, fsync to disk, or replication to multiple nodes. Durability is a spectrum — more replication = more durable.', color: '#ec4899' },
                        ].map((item) => (
                            <div key={item.letter} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                                    <span style={{
                                        width: '2.5rem', height: '2.5rem',
                                        background: `${item.color}22`,
                                        border: `1px solid ${item.color}44`,
                                        borderRadius: '8px',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontFamily: 'var(--font-display)',
                                        fontWeight: 800,
                                        fontSize: '1.25rem',
                                        color: item.color,
                                    }}>{item.letter}</span>
                                    <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>{item.name}</span>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>{item.description}</p>
                            </div>
                        ))}
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2.5rem', background: `${accentColor}08` }}>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            <strong style={{ color: accentColor }}>The "C" Problem:</strong> When a distributed database vendor says "we provide ACID transactions," ask specifically which isolation level they provide. "Read committed" is the default in PostgreSQL, Oracle, and SQL Server — it is nowhere near serializable. The ACID label without specifying isolation level is nearly meaningless.
                        </p>
                    </div>
                </div>
            </section>

            {/* Isolation Levels Table */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        The Four Isolation Levels
                    </h2>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '2rem' }}>
                        The SQL standard defines four isolation levels. Most databases implement read committed and snapshot isolation; true serializable isolation is rare and usually requires opting in.
                    </p>

                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Isolation Level', 'Guarantee', 'Prevents', 'Allows', 'Used In'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {isolationLevels.map((row, i) => (
                                    <tr key={row.level} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.level}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', maxWidth: '220px' }}>{row.guarantee}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: '#4ade80', fontSize: '0.85rem' }}>{row.preventsAnomaly}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: '#f87171', fontSize: '0.85rem', maxWidth: '200px' }}>{row.allows}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>{row.usedIn}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid #f59e0b`, marginBottom: '2.5rem' }}>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            <strong style={{ color: '#f59e0b' }}>Naming Chaos:</strong> PostgreSQL calls snapshot isolation "repeatable read." Oracle calls snapshot isolation "serializable." MySQL's "repeatable read" is a weaker MVCC variant that doesn't detect lost updates. IBM Db2 uses "repeatable read" to mean <em>serializability</em>. The SQL standard's definition of isolation levels is widely considered flawed and ambiguous — as a result, nobody really knows what "repeatable read" means.
                        </p>
                    </div>
                </div>
            </section>

            {/* Read Committed */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Read Committed: The Pragmatic Default
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Read committed makes two guarantees: you will only read data that has been committed (no dirty reads), and you will only overwrite data that has been committed (no dirty writes). It is the default isolation level in PostgreSQL, Oracle, SQL Server, and DB2.
                        </p>
                        <p style={{ marginBottom: '1rem' }}>
                            Dirty writes are prevented by holding a row-level lock when a transaction modifies a row — other transactions trying to modify the same row must wait until the first transaction commits or aborts.
                        </p>
                        <p>
                            Dirty reads are prevented without a lock: databases simply maintain two versions of each written row — the old committed value and the new in-progress value. Read requests see the old value until the writing transaction commits, then switch to the new value. This avoids blocking readers entirely.
                        </p>
                    </div>
                </div>
            </section>

            {/* Snapshot Isolation and MVCC */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Snapshot Isolation and MVCC
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Read committed still allows read skew: if you read two rows in the same transaction, a concurrent transaction may commit between those reads, making the two rows reflect different points in time. This is harmless for most queries but disastrous for long-running operations like backups (which need a consistent snapshot) or analytics queries (which compute aggregates across many rows).
                        </p>
                        <p style={{ marginBottom: '1rem' }}>
                            Snapshot isolation solves this: each transaction reads from a consistent snapshot taken at the start of the transaction. It will never see changes made by concurrently running transactions. The implementation is Multi-Version Concurrency Control (MVCC).
                        </p>
                    </div>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        How MVCC Works
                    </h3>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Every row in the table has two hidden fields: <code style={{ background: 'var(--glass-bg)', padding: '0.15rem 0.4rem', borderRadius: '4px', color: accentColor, fontSize: '0.85em' }}>inserted_by</code> (the transaction ID that created this version) and <code style={{ background: 'var(--glass-bg)', padding: '0.15rem 0.4rem', borderRadius: '4px', color: accentColor, fontSize: '0.85em' }}>deleted_by</code> (the transaction ID that deleted/overwrote it — initially null).
                        </p>
                        <p style={{ marginBottom: '1rem' }}>
                            An update is internally implemented as a delete-and-insert: the old row version is marked <code style={{ background: 'var(--glass-bg)', padding: '0.15rem 0.4rem', borderRadius: '4px', color: accentColor, fontSize: '0.85em' }}>deleted_by = [updating transaction]</code>, and a new row version is inserted with the updated value. Multiple versions of the same row coexist in the table as a linked list.
                        </p>
                        <p>
                            A background garbage collection process periodically removes row versions that are no longer visible to any active transaction.
                        </p>
                    </div>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        MVCC Visibility Rules
                    </h3>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1rem' }}>
                        At the start of each transaction, the database snapshots the set of in-progress transactions. A row version is visible to this transaction if and only if:
                    </p>
                    <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
                        {mvccVisibilityRules.map((rule, i) => (
                            <div key={i} className="glass-panel" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                <span style={{ color: accentColor, fontWeight: 700, fontSize: '1.1rem', minWidth: '1.5rem', fontFamily: 'var(--font-display)' }}>{i + 1}.</span>
                                <p style={{ color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6, fontSize: '0.95rem' }}>{rule}</p>
                            </div>
                        ))}
                    </div>

                    {(audience === 'Reviewer' || audience === 'Engineer') && (
                        <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2rem', background: `${accentColor}08` }}>
                            <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>Indexes and MVCC</p>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                                Index entries point to one of the versions of a row. Queries must iterate over versions to find one that is visible. When GC removes old versions, corresponding index entries are removed. An alternative (used in CouchDB, Datomic, LMDB) is immutable B-trees via copy-on-write: each write transaction creates a new B-tree root, which is a consistent snapshot at that point in time. No visibility filtering needed — subsequent writes can't modify existing B-tree pages.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Write Anomalies */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        The Full Anomaly Taxonomy
                    </h2>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '2rem' }}>
                        There are six distinct concurrency anomalies. Understanding them precisely is essential because each requires a different isolation level or mitigation strategy.
                    </p>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {writeAnomalies.map((anomaly, i) => (
                            <div key={anomaly.anomaly} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{anomaly.anomaly}</h3>
                                    <span style={{ background: `${accentColor}22`, color: accentColor, padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                        Fixed by: {anomaly.prevented}
                                    </span>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.75rem', fontSize: '0.95rem', lineHeight: 1.6 }}>{anomaly.description}</p>
                                <div style={{ background: 'var(--glass-bg)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '0.75rem' }}>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.04em' }}>EXAMPLE: </span>
                                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{anomaly.example}</span>
                                </div>
                                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}>
                                    <strong>Solution: </strong>{anomaly.solution}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid #f59e0b`, marginBottom: '2.5rem' }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>Write Skew in Practice</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            Write skew follows a pattern: (1) SELECT query checks a precondition, (2) application decides to proceed, (3) UPDATE/INSERT changes data that affects the precondition. Real examples include: two doctors simultaneously going off-call, double-booking a meeting room, two users claiming the same username, preventing double-spending of credits. The pattern is called a phantom when the precondition involves the <em>absence</em> of rows matching a condition — you can't lock rows that don't exist yet. Materializing conflicts (pre-creating lock rows) is a hack of last resort; proper serializable isolation is the right fix.
                        </p>
                    </div>
                </div>
            </section>

            {/* Lost Updates */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Preventing Lost Updates
                    </h2>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                        The lost update problem is the most common write-write conflict: two transactions both execute a read-modify-write cycle on the same object, and the second write overwrites the first without incorporating it. Several approaches are available at different levels of the stack.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
                        {[
                            { title: 'Atomic Database Operations', desc: 'Most databases provide atomic increment/update operations (e.g., UPDATE counter SET value = value + 1). These are concurrency-safe because the database serializes them. Best when the operation can be expressed as a single statement. ORMs often accidentally bypass these.', icon: '⚛' },
                            { title: 'Explicit Locking (FOR UPDATE)', desc: 'Use SELECT ... FOR UPDATE to lock the rows you intend to modify. Other transactions must wait until you commit. Required when the update logic cannot be expressed as a single atomic operation (e.g., game move validation). Risk: easy to forget a lock, introducing subtle race conditions.', icon: '🔒' },
                            { title: 'Automatic Detection', desc: 'PostgreSQL, Oracle, and SQL Server\'s snapshot isolation automatically detect lost updates and abort the offending transaction. Application must retry aborted transactions. MySQL/InnoDB\'s repeatable read does not detect lost updates — it silently allows them.', icon: '🔍' },
                            { title: 'Compare-and-Set (CAS)', desc: 'Only update if the value matches what you last read: UPDATE ... WHERE value = [old_value]. If another transaction changed the value, the update has no effect and must be retried. Note: under MVCC, the WHERE clause may be evaluated against a snapshot that doesn\'t see the concurrent change — implementation-dependent.', icon: '🔄' },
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

            {/* Serializability */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Serializability: The Gold Standard
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Serializable isolation is the strongest isolation level — it guarantees that the database behaves as if all transactions executed one at a time in some serial order, even if they actually ran concurrently. It prevents all the anomalies in the taxonomy above, including write skew and phantoms.
                        </p>
                        <p>
                            Three implementation strategies exist, with very different performance and operational characteristics.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {serializabilityMechanisms.map((mech, i) => (
                            <div key={mech.mechanism} className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${[accentColor, '#6366f1', '#10b981'][i]}` }}>
                                <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{mech.mechanism}</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.05em', margin: '0 0 0.25rem' }}>HOW IT WORKS</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>{mech.howItWorks}</p>
                                    </div>
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.05em', margin: '0 0 0.25rem' }}>THROUGHPUT</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>{mech.throughput}</p>
                                    </div>
                                    <div>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.05em', margin: '0 0 0.25rem' }}>TRADEOFFS</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', lineHeight: 1.5 }}>{mech.tradeoffs}</p>
                                    </div>
                                </div>
                                <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem' }}>
                                    <strong>Examples: </strong>{mech.examples}
                                </p>
                            </div>
                        ))}
                    </div>

                    {(audience === 'Reviewer' || audience === 'Engineer') && (
                        <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2rem', background: `${accentColor}08` }}>
                            <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>SSI: How Premise Violation Detection Works</p>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                                SSI builds on snapshot isolation. When a transaction reads data, the database records what the transaction read (the "premise" of subsequent writes). If, at commit time, another transaction has modified data that was read (invalidating the premise), the committing transaction is aborted. Two patterns trigger aborts: (1) a transaction reads a stale snapshot and writes based on that stale read; (2) a transaction reads data that was written after the snapshot by a concurrent transaction (stale detection on writes). Unlike 2PL, SSI never blocks — it only aborts at commit time if needed.
                            </p>
                        </div>
                    )}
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
                        <Link href="/knowledge/ddia-ch7-sharding" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem', transition: 'border-color 0.2s' }}>
                            ← Ch.7: Sharding
                        </Link>
                        <Link href="/knowledge/ddia-ch9-distributed-trouble" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem', transition: 'border-color 0.2s' }}>
                            Ch.9: The Trouble with Distributed Systems →
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
