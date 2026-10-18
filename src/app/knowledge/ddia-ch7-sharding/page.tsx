'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh7Sharding() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const shardingSchemes = [
        {
            scheme: 'Key-range sharding',
            how: 'Assign contiguous ranges of partition keys to each shard (like encyclopedia volumes A–Ba, Bb–Ca, …)',
            rangeScans: '✓ Efficient — all records in range are co-located',
            hotSpots: '❌ Risk — writes to sequential keys (e.g. timestamps) all hit same shard',
            rebalancing: 'Split shard in two when it exceeds size or write threshold; pre-splitting possible',
            usedIn: 'Bigtable, HBase, CockroachDB, RethinkDB, MongoDB, YugabyteDB, FoundationDB',
        },
        {
            scheme: 'Hash sharding (fixed shards)',
            how: 'Hash the partition key → assign hash to one of a fixed number of pre-created shards; move whole shards between nodes',
            rangeScans: '❌ Inefficient — range queries must hit all shards (scatter/gather)',
            hotSpots: '✓ Distributes load uniformly across nodes',
            rebalancing: 'Move whole shards between nodes; no shard splitting needed',
            usedIn: 'Citus (PostgreSQL), Riak, Elasticsearch, Couchbase',
        },
        {
            scheme: 'Hash-range sharding',
            how: 'Hash the key → assign ranges of hash values to shards (not individual hashes). Shards split when too large.',
            rangeScans: '~ Efficient within same partition key; inefficient across different partition keys',
            hotSpots: '✓ Uniform distribution via hashing',
            rebalancing: 'Split shard in two; add new boundaries when node is added',
            usedIn: 'YugabyteDB, DynamoDB, MongoDB (optional), Cassandra/ScyllaDB variant',
        },
        {
            scheme: 'Consistent hashing',
            how: 'Map both keys and nodes onto a ring; each key is owned by the next node clockwise. Variants: highest random weight (rendezvous), jump consistent hash.',
            rangeScans: '❌ No meaningful range ordering',
            hotSpots: '✓ Minimal key movement when nodes are added/removed',
            rebalancing: 'Add/remove node → only ~1/N of keys move',
            usedIn: 'Cassandra/ScyllaDB (variant), CDNs, some distributed caches',
        },
    ];

    const secondaryIndexApproaches = [
        {
            approach: 'Local secondary index (document-partitioned)',
            howItWorks: 'Each shard maintains its own secondary index covering only the records in that shard. A write only updates the index on the shard owning that record.',
            readCost: '❌ Scatter/gather — a query must be sent to ALL shards and results merged. Prone to tail latency amplification.',
            writeCost: '✓ Single shard — write only touches the shard owning the primary record',
            consistency: '✓ Always in sync with primary data on that shard',
            usedIn: 'MongoDB, Riak, Cassandra, Elasticsearch, SolrCloud, VoltDB',
        },
        {
            approach: 'Global secondary index (term-partitioned)',
            howItWorks: 'One index covers all shards, but is itself sharded by the indexed term/value (not by primary key). "color:red" entries from all shards appear in one place.',
            readCost: '✓ Single shard for the term — efficient single-term queries',
            writeCost: '❌ Multiple shards — writing one record may update index entries on several shards; requires distributed transaction or async replication',
            consistency: '⚠️ Often async — reads may see stale index (like replication lag)',
            usedIn: 'CockroachDB, TiDB, YugabyteDB; DynamoDB (async global secondary indexes)',
        },
    ];

    const requestRoutingApproaches = [
        {
            num: '01',
            title: 'Any-node routing (gossip)',
            description: 'Client contacts any node via round-robin load balancer. If that node owns the shard, it handles the request directly; otherwise it forwards to the correct node and relays the response. Each node must know the full shard-to-node mapping.',
            consistency: 'Weaker — gossip-based propagation means nodes may briefly disagree',
            usedIn: 'Riak (gossip protocol)',
        },
        {
            num: '02',
            title: 'Routing tier (dedicated coordinator)',
            description: 'All requests go through a shard-aware routing tier first. The tier determines which node to forward to, but does not process the request itself. Clients only need to know the routing tier address.',
            consistency: 'Strong — routing tier subscribes to coordination service (ZooKeeper/etcd) for authoritative shard assignments',
            usedIn: 'HBase (ZooKeeper), SolrCloud (ZooKeeper), MongoDB (mongos + config server)',
        },
        {
            num: '03',
            title: 'Client-side routing (shard-aware driver)',
            description: 'Clients maintain a local cache of the shard assignment and connect directly to the correct node. The client library subscribes to metadata changes.',
            consistency: 'Strong if kept in sync — client fetches fresh mapping from coordination service',
            usedIn: 'Kafka (clients), YugabyteDB, TiDB, ScyllaDB (Raft-based coordination built in)',
        },
    ];

    const hotSpotMitigations = [
        {
            technique: 'Key prefix/suffix randomisation',
            howItWorks: 'Append a 2-digit random number to the hot key, splitting it into 100 virtual keys distributed across shards',
            tradeoff: 'Reads must now query all 100 virtual keys and aggregate results. Bookkeeping needed: which keys are "split" hot keys?',
            bestFor: 'Known hot keys (celebrity posts, viral content) with read-heavy or write-heavy load',
        },
        {
            technique: 'Composite key prefix',
            howItWorks: 'Prefix the hot attribute (e.g. timestamp) with another attribute (e.g. sensor_id) so the sort key is (sensor_id, timestamp) instead of (timestamp)',
            tradeoff: 'Range scans over time now require one query per sensor_id instead of a single range query',
            bestFor: 'IoT/time-series data where the "natural" key ordering creates hot write shards',
        },
        {
            technique: 'Dedicated hot-key shard',
            howItWorks: 'Place the hot key in a shard by itself, potentially on a dedicated high-capacity node',
            tradeoff: 'Manual management; requires monitoring to detect hot keys dynamically',
            bestFor: 'A small number of predictably hot keys (e.g. a platform\'s own system account)',
        },
        {
            technique: 'Heat management / adaptive capacity',
            howItWorks: 'The system automatically detects hot shards and splits them, migrates them to less-loaded nodes, or allocates more resources',
            tradeoff: 'Expensive operation; splitting under high load can cascade into overload',
            bestFor: 'Cloud-native databases with built-in auto-scaling (DynamoDB adaptive capacity)',
        },
    ];

    const mentalModels = [
        {
            label: 'Sharding is a last resort, not a default',
            detail: 'A single modern machine can handle a very large workload — tens of thousands of IOPS, hundreds of gigabytes of RAM, terabytes of SSD. Read throughput problems are solved by replication (Ch.6), not sharding. Shard only when your data volume or write throughput genuinely exceeds single-node capacity. Sharding adds permanent complexity: choosing a partition key, handling cross-shard operations, managing rebalancing. Get the most out of a single node first.',
        },
        {
            label: 'The partition key decision is permanent (and painful to change)',
            detail: 'All records with the same partition key live in the same shard. Once you\'ve chosen the partition key, changing it requires resharding — an expensive operation that rewrites all data, consumes disk space, and in some systems requires downtime. Choose a key with high cardinality (many distinct values), even distribution under your real workload, and alignment with your most common access pattern (single-record lookup vs. range scan).',
        },
        {
            label: 'Hash sharding trades range scans for uniform load',
            detail: 'Hashing destroys the sort order of keys, making range queries expensive (scatter/gather across all shards). This is acceptable for key-value workloads where you always look up by exact key. For time-series, logs, or ordered data where you frequently scan a range, key-range or hash-range sharding is better. Cassandra and DynamoDB\'s hash-range sharding is the practical compromise: hash for uniform distribution, sort within the shard for range scan efficiency.',
        },
        {
            label: 'Local indexes are fast to write, slow to read; global indexes are the opposite',
            detail: 'A local secondary index only covers one shard — updates are fast (single shard), but queries that don\'t know the partition key must scatter to all shards. A global secondary index covers all shards — reads are fast (single index shard), but writes must update multiple index shards, requiring distributed coordination. Neither is free. Choose based on your read/write ratio and whether reads are usually on the partition key.',
        },
        {
            label: 'Rebalancing is expensive — minimise data movement',
            detail: 'Hash modulo N is naive: adding one node moves ~(N-1)/N of all keys. Fixed shard count solves this: only whole shards move, and only a 1/N fraction of shards. Hash-range sharding further limits movement by only splitting the affected range boundary. The right approach depends on how often you add/remove nodes and how much data movement your network can absorb without impacting production traffic.',
        },
        {
            label: 'Coordination services solve the routing metadata problem',
            detail: 'Every routing approach requires answering "which shard is on which node?" This metadata must be consistent, fault-tolerant, and kept up-to-date. ZooKeeper and etcd solve this using consensus algorithms (Raft/Paxos) — they maintain the authoritative shard assignment and notify routing tiers when it changes. Modern databases (Kafka, YugabyteDB, TiDB, ScyllaDB) embed Raft directly rather than depending on an external ZooKeeper cluster.',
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
                                DDIA · Ch.7
                            </span>
                            <span style={{ background: 'var(--glass-bg)', color: 'var(--text-muted)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem' }}>
                                Data &amp; Systems
                            </span>
                            <span style={{ background: 'var(--glass-bg)', color: 'var(--text-muted)', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.8rem' }}>
                                24 min read
                            </span>
                        </div>

                        <h1 className="hero-headline" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBottom: '1.25rem', lineHeight: 1.15 }}>
                            Sharding: Splitting a Dataset Across Many Machines
                        </h1>

                        {audience === 'Layman' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                When a database grows too large for one machine, you split it into smaller pieces — shards — and store each piece on a different server. This article explains how databases decide which record goes to which shard, how they keep the load balanced as the dataset grows, and why searching by anything other than the main key becomes surprisingly complicated.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                Chapter 7 of DDIA 2nd ed. distilled: sharding as the horizontal scaling tool of last resort; the four sharding algorithms (key-range, hash/fixed-shards, hash-range, consistent hashing); skewed workloads and hot-key mitigation; automatic vs. manual rebalancing trade-offs; the three request routing approaches (any-node, routing tier, client-side); and the two secondary index strategies (local/document-partitioned vs. global/term-partitioned) with their read/write cost trade-offs.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                A structured treatment of sharding: partition key selection (cardinality, distribution, access pattern alignment); key-range sharding (pre-splitting, split-on-size/throughput, merge on shrink, B-tree analogy); hash sharding (hash(key) % N problem → fixed shard count, shard migration); hash-range sharding (Cassandra/ScyllaDB/DynamoDB/YugabyteDB); consistent hashing variants (rendezvous/HRW, jump consistent hash); hot-key mitigations (key randomisation, composite prefix, dedicated shard, adaptive capacity); rebalancing (automatic vs. manual, cascading failure risk); request routing (gossip vs. ZooKeeper/etcd vs. embedded Raft); local vs. global secondary indexes (scatter/gather vs. distributed write cost).
                            </p>
                        )}
                    </div>

                    <div className="article-content">

                        {/* ── Why Shard ── */}
                        <h2>Replication vs. Sharding: Two Different Problems</h2>
                        <p>
                            Distributed databases spread data across nodes in two complementary ways. <strong>Replication</strong> (Ch.6) keeps copies of the same data on multiple nodes — solving availability and read scalability. <strong>Sharding</strong> (this chapter) splits the dataset itself into smaller subsets called <em>shards</em> (also called partitions, ranges, tablets, vnodes, or token-ranges depending on the database) — solving write scalability and storage capacity.
                        </p>
                        <p>
                            The two are usually combined: each shard is replicated across multiple nodes for fault tolerance, and each node may act as the leader for some shards and a follower for others. But the choice of sharding scheme is mostly independent of the replication scheme.
                        </p>

                        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, margin: '2rem 0' }}>
                            <strong>Sharding is a last resort.</strong> A single modern machine can handle a very large workload. Sharding adds permanent operational complexity: you must choose a partition key (hard to change later), handle cross-shard operations (expensive), and manage rebalancing. Use replication for read throughput and availability. Reach for sharding only when data volume or write throughput genuinely exceeds single-node capacity.
                        </div>

                        <h2>The Goal: Avoiding Skew and Hot Spots</h2>
                        <p>
                            The entire point of sharding is to spread data and query load evenly across nodes. If the distribution is uneven — some shards have much more data or traffic than others — the distribution is called <em>skewed</em>. In the extreme case, all load ends up on a single shard, leaving the other nodes idle. A shard with disproportionately high load is called a <em>hot shard</em> or <em>hot spot</em>. A single key with very high traffic is called a <em>hot key</em>.
                        </p>
                        <p>
                            The sharding algorithm determines the partition key of a record and maps it to a shard. A good algorithm distributes both data and requests evenly, and must support <em>rebalancing</em> — redistributing shards as nodes are added or removed — without moving more data than necessary.
                        </p>

                        {/* ── Sharding for Multitenancy ── */}
                        <h2>Sharding for Multitenancy</h2>
                        <p>
                            Beyond scalability, sharding is commonly used in SaaS products to isolate tenants (customers). Each tenant gets their own shard or set of shards, providing resource isolation (one tenant's expensive query doesn't affect others), permission isolation (access control bugs are contained), cell-based architecture (fault isolation between tenant groups), per-tenant backup/restore, regulatory compliance (GDPR right-to-erasure maps to a simple shard delete), data residency (assign a tenant's shard to a specific region), and gradual schema rollout (migrate one tenant at a time).
                        </p>
                        <p>
                            The main challenges: if a single tenant grows too large for one node, you need to shard within that tenant. And if you have many small tenants, creating a separate shard for each incurs too much overhead — you'll need to group small tenants together, which makes moving them as they grow more complex.
                        </p>

                        {/* ── Four Sharding Algorithms ── */}
                        <h2>Four Sharding Algorithms</h2>
                        <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Scheme</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 0.9rem', color: accentColor, fontWeight: 600 }}>How it works</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 0.9rem', color: accentColor, fontWeight: 600 }}>Range scans</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 0.9rem', color: accentColor, fontWeight: 600 }}>Hot spots</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 0.9rem', color: accentColor, fontWeight: 600 }}>Used in</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {shardingSchemes.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                            <td style={{ padding: '0.75rem 0.9rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.scheme}</td>
                                            <td style={{ padding: '0.75rem 0.9rem', color: 'var(--text-secondary)' }}>{row.how}</td>
                                            <td style={{ padding: '0.75rem 0.9rem', color: 'var(--text-secondary)' }}>{row.rangeScans}</td>
                                            <td style={{ padding: '0.75rem 0.9rem', color: 'var(--text-secondary)' }}>{row.hotSpots}</td>
                                            <td style={{ padding: '0.75rem 0.9rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{row.usedIn}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <h3>Key-Range Sharding</h3>
                        <p>
                            Key-range sharding assigns a contiguous range of partition keys to each shard — like volumes of a paper encyclopedia (A–Bk, Bl–Cz, …). The boundaries between ranges are chosen to distribute data evenly, not alphabetically. Within each shard, keys are stored in sorted order (in a B-tree or SSTable), making range scans efficient.
                        </p>
                        <p>
                            The classic trap: if you use a timestamp as the partition key for time-series data, all current writes go to the "this month" shard while the others sit idle. Fix this by prepending the sensor or device ID to the key: <code style={{ background: 'var(--glass-bg)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>(sensor_id, timestamp)</code> — writes spread across sensors, and range queries over time require one query per sensor but stay efficient.
                        </p>
                        <p>
                            Rebalancing: a shard split is triggered when it exceeds a configured size (HBase default: 10 GB) or write throughput threshold. The shard is split into two sub-ranges, each moved to a node. This is expensive — it requires rewriting all the shard's data into new files, similar to a compaction. Splitting a heavily loaded shard can exacerbate the load it's already under.
                        </p>

                        <h3>Hash Sharding with Fixed Shard Count</h3>
                        <p>
                            Hash sharding applies a hash function to the partition key and uses the hash value to assign the key to a shard. A good hash function distributes keys uniformly regardless of the structure of the input — timestamps that are very close together will hash to completely different values.
                        </p>
                        <p>
                            <strong>Don't use hash(key) % N.</strong> When the number of nodes N changes, almost every key has to move to a different node — causing a massive, disruptive data migration. Instead, create many more shards than nodes upfront (e.g., 1,000 shards for 10 nodes = 100 shards per node). Keys are assigned to shards by <code style={{ background: 'var(--glass-bg)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>hash(key) % 1000</code>; the system separately tracks which shard is on which node. When a node is added, only whole shards are migrated — no keys change their shard, just the shard changes its host node.
                        </p>

                        <h3>Hash-Range Sharding</h3>
                        <p>
                            The practical best-of-both-worlds for many production systems. Rather than assigning each key directly to a shard by hash, the entire hash space (e.g., 0 to 2³²-1) is divided into contiguous <em>ranges of hash values</em>, and each shard owns one range. This combines the uniform distribution of hashing with the adaptive splitting of key-range sharding: a shard can be split when it gets too large or too hot, adding a new boundary mid-range without affecting other shards. DynamoDB and YugabyteDB use this approach. Cassandra and ScyllaDB use a variant where each node is assigned several hash ranges with random boundaries, smoothing out imbalances.
                        </p>

                        <h3>Consistent Hashing</h3>
                        <p>
                            A consistent hashing algorithm maps both keys and nodes onto a conceptual ring; each key is owned by the nearest node clockwise. The defining property: when a node is added or removed, only ~1/N of keys move (where N is the number of nodes), versus ~(N-1)/N for naive modulo hashing. Several variants exist — <em>highest random weight</em> (rendezvous hashing) and <em>jump consistent hash</em> — each with different performance characteristics. Cassandra's ring-based sharding is related but not identical: it splits existing ranges rather than assigning individual keys to the new node.
                        </p>
                        <p>
                            Note: "consistent" here refers to the key-to-shard assignment staying stable as the cluster changes. It has nothing to do with replica consistency (Ch.6) or ACID consistency (Ch.8).
                        </p>

                        {/* ── Hot Spots ── */}
                        <h2>Skewed Workloads and Hot-Key Mitigation</h2>
                        <p>
                            Even with a good hash function, if some keys receive far more traffic than others — a celebrity's user ID on a social network, a viral post ID — you still get a hot shard. The hash distributes different keys evenly, but not different access frequencies.
                        </p>
                        <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Technique</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>How it works</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Trade-off</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Best for</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {hotSpotMitigations.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.technique}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.howItWorks}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.tradeoff}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.bestFor}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p>
                            Hot-key management is harder than it looks because load patterns change over time: a post that goes viral today will cool down in two days. The optimal strategy for a hot write key may be different from a hot read key. Cloud databases like DynamoDB address this with <em>adaptive capacity</em> — automatically detecting and provisioning more resources for hot shards.
                        </p>

                        {/* ── Rebalancing ── */}
                        <h2>Rebalancing: Automatic or Manual?</h2>
                        <p>
                            When nodes are added or removed, shards must be redistributed — <em>rebalancing</em>. This involves moving data across the network, which is expensive and can impact production traffic. The key question: should this happen automatically or require human approval?
                        </p>
                        <p>
                            <strong>Fully automatic rebalancing</strong> is convenient for routine maintenance and enables auto-scaling (DynamoDB can add/remove capacity in minutes). But it can be dangerous in combination with automatic failure detection: if a node is overloaded and responding slowly, other nodes may conclude it has failed and trigger a rebalance — moving shards away from it, which adds even more load to the network, potentially causing a <em>cascading failure</em> where other nodes also become overloaded and are also incorrectly assumed to have failed.
                        </p>
                        <p>
                            <strong>Manual rebalancing</strong> (or human-in-the-loop) is slower but more predictable. Couchbase and Riak suggest a rebalancing plan automatically but require an administrator to commit it. Many teams also use manual pre-emptive rebalancing before known traffic spikes — Cyber Monday, a major sporting event — to avoid triggering an expensive automatic rebalance under maximum load.
                        </p>

                        {/* ── Request Routing ── */}
                        <h2>Request Routing: Getting to the Right Node</h2>
                        <p>
                            Once data is sharded, every request must be routed to the node that holds the relevant shard. This is the <em>request routing</em> problem (also called service discovery for stateful data). It has an extra difficulty compared to stateless service discovery: a request for a key can only be handled by a node that is a replica for the shard containing that key — you can't send it to just any node.
                        </p>
                        <div style={{ display: 'grid', gap: '1rem', margin: '2rem 0' }}>
                            {requestRoutingApproaches.map((item, i) => (
                                <div key={i} className="glass-panel" style={{ padding: '1.5rem' }}>
                                    <div style={{ fontWeight: 700, color: accentColor, marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                                        {item.num} · {item.title}
                                    </div>
                                    <p style={{ margin: '0 0 0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                        {item.description}
                                    </p>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        <strong>Consistency:</strong> {item.consistency}
                                    </p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        <strong>Used in:</strong> {item.usedIn}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <p>
                            All routing approaches face the same core metadata problem: who decides which shard lives on which node, and how does every participant learn about changes? The production answer is almost always a coordination service. ZooKeeper and etcd maintain the authoritative shard-to-node mapping using a consensus algorithm (Raft or Paxos), providing fault tolerance against split-brain. Nodes register themselves in ZooKeeper; routing tiers and shard-aware clients subscribe for updates. Modern databases — Kafka, YugabyteDB, TiDB, ScyllaDB — embed Raft directly, eliminating the external ZooKeeper dependency.
                        </p>

                        {/* ── Secondary Indexes ── */}
                        <h2>Sharding and Secondary Indexes</h2>
                        <p>
                            Sharding works cleanly for key-value access — you know the partition key, you find the shard, you fetch the record. Secondary indexes break this model. A secondary index doesn't identify a record uniquely; it maps a value to a list of primary-key IDs (a <em>postings list</em>). The index entries don't map neatly to shards based on primary key.
                        </p>
                        <div style={{ overflowX: 'auto', margin: '2rem 0' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Approach</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>How it works</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Read cost</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Write cost</th>
                                        <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600 }}>Used in</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {secondaryIndexApproaches.map((row, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{row.approach}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.howItWorks}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.readCost}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)' }}>{row.writeCost}</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{row.usedIn}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <h3>Local Secondary Indexes in Depth</h3>
                        <p>
                            Each shard maintains its own local index covering only the records it owns. A write to a record only updates the index on that record's shard. Reads that use the secondary index without knowing the partition key must query every shard and merge the results — a <em>scatter/gather</em> query. The query is sent to all shards in parallel, but you still have to wait for the slowest shard to respond (tail latency amplification). Adding more shards stores more data but doesn't increase secondary index query throughput — every shard still has to process every scatter/gather query.
                        </p>

                        <h3>Global Secondary Indexes in Depth</h3>
                        <p>
                            A global index covers records from all shards, but is itself sharded by the indexed term. For a car listing database, a global index on <code style={{ background: 'var(--glass-bg)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>color</code> might put colors a–r in shard 0 and s–z in shard 1. A query for <code style={{ background: 'var(--glass-bg)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>color=red</code> hits exactly one index shard — efficient. But writing a new car listing might update index entries on several shards (one for color, one for make, one for location). This requires either a distributed transaction (expensive, adds latency) or asynchronous updates (fast, but reads from the global index may see stale data). DynamoDB's global secondary indexes are updated asynchronously, making them similar in behaviour to replication lag.
                        </p>

                        {(audience === 'Reviewer' || audience === 'Engineer') && (
                            <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, margin: '2rem 0' }}>
                                <strong>Data warehouses and partitioning:</strong> BigQuery, Snowflake, and Delta Lake all use partitioning for query performance — not just for scalability. In BigQuery, the partition key determines which partition a record resides in, while "cluster columns" determine sort order within partitions. Snowflake uses "micro-partitions" automatically, with optional cluster keys. Delta Lake supports both manual and automatic partition assignment. Clustering data improves both range scan performance and compression efficiency (sorted data of similar type compresses better).
                            </div>
                        )}

                        {/* ── Mental Models ── */}
                        <h2>Six Mental Models for Sharding</h2>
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
                                    { slug: 'ddia-ch6-replication', label: 'Ch.6 · Replication' },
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
                                href="/knowledge/ddia-ch6-replication"
                                style={{ color: accentColor, textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                            >
                                ← Ch.6 · Replication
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
