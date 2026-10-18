'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh4StorageRetrieval() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const storageEngineComparison = [
        { aspect: 'Write pattern', lsmTree: 'Append-only sequential writes to WAL + memtable', bTree: 'In-place random overwrites to fixed-size pages' },
        { aspect: 'Read performance', lsmTree: 'Must check memtable + multiple SSTable levels', bTree: 'O(log n) page traversal — predictable, single path' },
        { aspect: 'Range queries', lsmTree: 'Parallel scan across compacted SSTables', bTree: 'Natural sequential scan along sorted leaf pages' },
        { aspect: 'Write amplification', lsmTree: 'Lower — one sequential write path; compaction amortised', bTree: 'Higher — WAL + in-place page write (2–3× amplification)' },
        { aspect: 'Disk fragmentation', lsmTree: 'Low — compaction rewrites clean, sequentially packed files', bTree: 'Grows over time — deleted/updated pages leave gaps' },
        { aspect: 'Crash recovery', lsmTree: 'WAL replay + memtable reconstruction on restart', bTree: 'WAL (redo log) must be replayed to fix partial writes' },
        { aspect: 'Best use case', lsmTree: 'Write-heavy workloads: event logs, IoT, time-series ingestion', bTree: 'Read-heavy OLTP: banking, e-commerce, general-purpose SQL' },
        { aspect: 'Examples', lsmTree: 'RocksDB, Cassandra, ScyllaDB, HBase, LevelDB', bTree: 'PostgreSQL, MySQL InnoDB, SQLite, Oracle' },
    ];

    const indexTypes = [
        { type: 'Hash index', mechanism: 'In-memory key → byte offset map', strengths: 'O(1) exact-key lookups', limitations: 'Must fit in RAM; no range queries', usedBy: 'Bitcask (Riak)' },
        { type: 'Sparse index (SSTable)', mechanism: 'One entry per compressed block of sorted keys', strengths: 'Compressed blocks, supports range scans', limitations: 'Slightly slower than dense for exact keys', usedBy: 'RocksDB, Cassandra, HBase' },
        { type: 'B-tree', mechanism: 'Fixed-size pages, branching factor ~500, O(log n) depth', strengths: 'Fast reads, range queries, well-understood', limitations: 'Write amplification, fragmentation over time', usedBy: 'PostgreSQL, MySQL InnoDB, SQLite' },
        { type: 'Clustered index', mechanism: 'Row data stored directly within the index structure', strengths: 'Fastest reads by primary key — no heap lookup', limitations: 'Extra space; only one per table', usedBy: 'MySQL InnoDB (primary key), SQL Server' },
        { type: 'Covering / included-cols index', mechanism: 'Some column values stored inside the index leaf', strengths: 'Can answer certain queries from index alone', limitations: 'Duplication slows writes; uses more disk', usedBy: 'PostgreSQL, MySQL, SQL Server' },
        { type: 'Multidimensional (R-tree)', mechanism: 'Hierarchical spatial partitioning — groups nearby points', strengths: 'Two-dimensional range queries (lat/lng, color/size)', limitations: 'Not designed for high-dimensional vectors', usedBy: 'PostGIS, Oracle Spatial' },
        { type: 'Inverted index', mechanism: 'Term → postings list (doc IDs containing that term)', strengths: 'Full-text keyword search, fuzzy matching', limitations: 'Index rebuild cost; language-specific preprocessing', usedBy: 'Lucene / Elasticsearch / Solr, PostgreSQL GIN' },
        { type: 'Vector index (HNSW/IVF)', mechanism: 'Hierarchical graph or centroid-partitioned space', strengths: 'Approximate nearest-neighbour semantic search', limitations: 'Approximate results; memory-intensive', usedBy: 'pgvector, Pinecone, Weaviate, Qdrant' },
    ];

    const columnVsRow = [
        { dimension: 'Storage layout', rowOriented: 'All columns of a row stored together on disk', columnOriented: 'All values of each column stored together' },
        { dimension: 'Query pattern', rowOriented: 'SELECT * — every column needed, few rows', columnOriented: 'SELECT 3 cols, scan millions of rows (analytics)' },
        { dimension: 'I/O efficiency', rowOriented: 'Loads full 100-column row to read 3 columns', columnOriented: 'Loads only the 3 required columns' },
        { dimension: 'Compression', rowOriented: 'Mixed types per row — poor compression ratio', columnOriented: 'Homogeneous values per column — excellent (bitmap + RLE)' },
        { dimension: 'Write performance', rowOriented: 'Efficient in-place row updates', columnOriented: 'Bulk ETL writes; individual row writes are expensive' },
        { dimension: 'Best for', rowOriented: 'OLTP (banking, e-commerce, general-purpose SQL)', columnOriented: 'OLAP (data warehouse, BI dashboards, analytics)' },
        { dimension: 'Examples', rowOriented: 'PostgreSQL, MySQL, MongoDB', columnOriented: 'Snowflake, BigQuery, Redshift, DuckDB, Parquet, Arrow' },
    ];

    const lsmTreeSteps = [
        { num: '01', title: 'Write to the WAL', body: 'Every write is first appended to a Write-Ahead Log (WAL) on disk. If the process crashes before anything else, the WAL allows full replay and recovery.' },
        { num: '02', title: 'Insert into the memtable', body: 'The write is then added to an in-memory sorted tree — typically a red-black tree or skip list. The memtable keeps all recent writes in sorted key order, ready for fast sequential flushing.' },
        { num: '03', title: 'Flush memtable → SSTable segment', body: 'When the memtable exceeds a size threshold (e.g., a few MB), it is flushed to disk as an immutable SSTable (Sorted String Table) segment — keys sorted, values compressed, a sparse index written alongside.' },
        { num: '04', title: 'Background compaction', body: 'Periodic background threads merge SSTable segments using a merge-sort approach. Compaction removes deleted tombstone records, deduplicates keys (keeping only the latest value), and reclaims disk space.' },
        { num: '05', title: 'Bloom filter guards reads', body: 'Before scanning any SSTable for a key, the engine consults a Bloom filter — a probabilistic set membership structure. If the filter says "not present," the segment is skipped entirely, eliminating unnecessary disk I/O.' },
        { num: '06', title: 'Compaction strategies shape trade-offs', body: 'Size-tiered compaction (Cassandra default) merges similar-sized SSTables — high write throughput but larger temporary space during merges. Leveled compaction (RocksDB default) compacts incrementally into bounded levels — better read performance and space efficiency, more I/O during writes.' },
    ];

    const mentalModels = [
        { num: '01', title: 'Every index is a read-write trade-off', body: 'Indexes make reads faster at the cost of every write. An index must be updated on every INSERT, UPDATE, and DELETE. A table with 10 indexes pays 10 index-update costs per write. The right number of indexes is the minimum set that makes your query patterns acceptable.' },
        { num: '02', title: 'LSM-trees turn random writes into sequential writes', body: 'Random disk I/O is 10–100× slower than sequential. LSM-trees\'s fundamental insight: batch and sort writes in memory, then flush sequentially to disk. This is why Cassandra and RocksDB can saturate SSD write throughput in a way B-trees cannot.' },
        { num: '03', title: 'Column storage is I/O selectivity applied to analytics', body: 'A data warehouse query touching 4 of 100 columns with row storage must load 96 unnecessary columns for every row scanned. Column storage loads only what the query needs. For petabyte-scale tables, this is the difference between a 3-second query and a 3-hour one.' },
        { num: '04', title: 'In-memory databases are faster because of encoding, not skipping disk reads', body: 'The OS already caches hot disk blocks in RAM, so a disk-based database rarely touches disk for frequently-read data. In-memory databases win because they avoid the overhead of encoding data structures into a form that can be written to disk — they operate directly on native in-memory representations like linked lists, priority queues, and hash maps.' },
        { num: '05', title: 'OLTP and OLAP have fundamentally different access patterns', body: 'OLTP: high volume of small reads/writes, typically accessing a single record by primary key or secondary index. OLAP: low volume of complex queries, each scanning millions of rows and aggregating across many columns. These patterns are so different that modern systems specialise — PostgreSQL for OLTP, Snowflake/DuckDB for OLAP.' },
        { num: '06', title: 'Vector indexes are multidimensional indexes for semantic similarity', body: 'Full-text search treats each word as a dimension. Vector indexes generalise this to 1,000+ floating-point dimensions, where nearby vectors represent semantically similar documents. HNSW indexes navigate a hierarchical graph of the vector space — like R-trees for geospatial data, but for embedding space.' },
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
                            DDIA · Ch.4
                        </span>
                        <span style={{ background: '#f59e0b20', color: '#f59e0b', padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, border: '1px solid #f59e0b40' }}>
                            Data &amp; Systems
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>26 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Storage and Retrieval: How Databases Really Work Under the Hood
                    </h1>

                    {/* Audience-aware lead */}
                    <div className="glass-panel" style={{ maxWidth: '700px', borderLeft: `4px solid ${accentColor}` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                                When you save something to a database, where does it actually go? And how does the database find it again so fast? This article answers those questions by walking through the two most important storage engine families — the append-first log-structured engines used by Cassandra and RocksDB, and the classic B-tree engines powering PostgreSQL and MySQL — then explaining how analytical databases go even further by storing data sideways, column by column, to answer big questions over billions of rows.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                                {audience === 'Reviewer'
                                    ? 'Chapter 4 of DDIA 2nd ed. distilled: the progression from append-only bash logs to hash indexes, SSTables, and LSM-trees; B-tree internals with branching factor, WAL, and copy-on-write variants; a structured B-tree vs LSM-tree comparison across eight dimensions; secondary indexes and clustered/covering index trade-offs; in-memory databases; OLTP vs OLAP access patterns; column-oriented storage with bitmap compression and run-length encoding; vectorised query execution; materialized data cubes (OLAP cubes); full-text inverted indexes via Lucene; and vector embeddings with HNSW and IVF indexes for semantic search.'
                                    : 'Log-structured storage: append-only log → hash index (key→byte offset) → SSTable with sparse index → LSM-tree (memtable flush, mergesort compaction, tombstones, WAL, Bloom filters, size-tiered vs leveled compaction). B-trees: fixed-size pages, branching factor ~500, O(log n) depth, WAL, copy-on-write (LMDB). B-tree vs LSM-tree: write amplification, fragmentation, sequential vs random I/O. Index types: clustered, covering, multidimensional (R-trees), inverted (Lucene/GIN), vector (HNSW/IVF). Column-oriented storage: bitmap encoding, run-length encoding, sort order as indexing, LSM-structured writes, vectorised processing vs JIT compilation. OLAP cube materialised aggregates. Vector indexes: embedding models, cosine similarity, IVF centroid clustering, HNSW hierarchical graph traversal.'}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section">
                <div className="article-content" style={{ maxWidth: '760px', margin: '0 auto', padding: '0 1.5rem' }}>

                    {/* ── 1. The Simplest Database ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        The World&apos;s Simplest Database
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Kleppmann opens the chapter with a provocative two-line database in bash: one function appends a key-value pair to a plain text file, another scans the file from the end to find the latest value for a key. It works. It is durable (survives crashes), it handles concurrent writers on most systems, and appending to a file is one of the fastest operations a disk can perform. The problem is reading: finding a key requires scanning the entire file — O(n) time. With a gigabyte of data, that means reading a gigabyte for every lookup. This is why we need indexes.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            The chapter opens with a two-function bash database: <code>db_set</code> appends <code>key,value</code> to a flat file; <code>db_get</code> greps for the key and takes the last match. Write performance is optimal — sequential appends are the fastest disk operation. The problem is read performance: O(n) full-file scan per lookup. With 10 GB of data, every read loads 10 GB. The core insight is that write efficiency and read efficiency are in fundamental tension, and every index design is a negotiated settlement between them.
                        </p>
                    )}

                    <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, marginBottom: '2rem' }}>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.95rem' }}>
                            <strong style={{ color: 'var(--text-primary)' }}>Key principle:</strong> An index is additional data structure derived from the primary data. Maintaining it adds overhead to every write. Choosing what to index means choosing which queries are fast at the cost of slower writes. Databases generally do not index everything by default — the application developer makes this call.
                        </p>
                    </div>

                    {/* ── 2. Hash Indexes ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Hash Indexes: Fast Lookups, RAM Constraints
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            The first serious improvement over the linear scan is keeping a map in memory: for each key, store the position in the file where the value lives. To read a key, you look it up in the memory map and jump directly to that position in the file. Bitcask, the storage engine in Riak, works exactly this way. The catch: the entire key set must fit in RAM. If you have a billion keys, you need a billion entries in your hash map. For systems with a bounded number of keys that are written very frequently — say, a URL shortener counting click events per URL — this is an excellent fit.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Bitcask (Riak&apos;s storage engine) maintains an in-memory hash map from key → byte offset in the log file. Reads become a memory lookup followed by a single disk seek. Writes remain sequential appends. Compaction of log segments handles reclaiming space from overwritten or deleted keys. The core limitations: the entire key set must fit in RAM (no range queries, no overflow to disk), and crash recovery requires scanning segments to rebuild the hash map (mitigated by snapshotting the map to disk). Best fit: high write rates over a bounded key set where range queries are not required.
                        </p>
                    )}

                    {/* ── 3. SSTables and LSM-Trees ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        SSTables and LSM-Trees: Write-Optimised Storage
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            The leap beyond the hash index is to keep the log&apos;s keys sorted — producing a Sorted String Table, or SSTable. Sorted keys unlock two things: you only need one index entry per block of nearby keys (a sparse index), dramatically reducing memory use; and you can find a range of keys efficiently by scanning forward from a known position. The database writes to a fast in-memory tree first (called a memtable), then periodically flushes it to disk as an SSTable segment. Background compaction merges old segments together, keeping the system tidy. This design — memtable, SSTable segments, and compaction — is called an LSM-tree (Log-Structured Merge-Tree), and it powers Cassandra, RocksDB, HBase, and ScyllaDB.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            SSTable (Sorted String Table) improves on the unsorted hash-indexed log by maintaining keys in sorted order within each segment file. A sparse in-memory index (one entry per compressed block) replaces the full hash map — far lower RAM requirement. Range queries become sequential scans from a known offset. Merging segments uses an O(n) merge-sort procedure, efficient even for large datasets. LSM-tree (Log-Structured Merge-Tree) is the architecture that ties these together: writes go to a WAL, then to an in-memory sorted structure (memtable — typically a red-black tree or skip list), which flushes to immutable SSTable segments on disk, which are periodically compacted in the background.
                        </p>
                    )}

                    {/* LSM-Tree steps */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                        {lsmTreeSteps.map((step) => (
                            <div key={step.num} className="glass-panel" style={{ padding: '1.25rem 1.5rem' }}>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                    <span style={{ color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', minWidth: '2rem', flexShrink: 0 }}>
                                        {step.num}
                                    </span>
                                    <div>
                                        <div style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.35rem' }}>{step.title}</div>
                                        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>{step.body}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ── 4. B-Trees ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        B-Trees: The Dominant Index Structure for 50 Years
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            B-trees take a completely different approach. Instead of an append-only log, they divide the database into fixed-size pages — typically 4 to 16 kilobytes — and update data in-place. Every key lives in a page somewhere in a hierarchy: a root page points to branch pages, which point to leaf pages, which contain the actual values. To find a key, you start at the root and follow pointers down through a handful of levels. A typical B-tree with a branching factor of 500 needs only four levels to index four trillion keys — remarkably shallow for such depth. PostgreSQL, MySQL InnoDB, SQLite, and Oracle all use B-trees as their primary index structure.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            B-trees organise data as a tree of fixed-size pages (4–16 KiB). Each page contains up to <em>n</em> keys and <em>n+1</em> pointers to child pages (branching factor, typically ~500). Leaf pages contain actual values or heap pointers; internal pages contain only keys and pointers. Tree depth stays at O(log n) — a four-level tree with branching factor 500 can index 500⁴ ≈ 62.5 trillion keys. Writes modify pages in-place; a WAL (write-ahead log) ensures atomicity for multi-page operations (e.g., page splits). An alternative: copy-on-write B-trees (used by LMDB) write modified pages to new locations rather than overwriting — providing atomic snapshots without a WAL, at the cost of more write amplification.
                        </p>
                    )}

                    <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, marginBottom: '2rem' }}>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.95rem' }}>
                            <strong style={{ color: 'var(--text-primary)' }}>Crash safety in B-trees:</strong> A page split (one page overflowing into two) requires writing at least three pages: the two new pages and the parent page containing updated pointers. If the process crashes mid-split, the tree is in an inconsistent state. The WAL (Write-Ahead Log) — an append-only file written before any page is modified — allows the database to replay or undo partial operations after a restart. This is why every major relational database writes to both a WAL and its data files on every write.
                        </p>
                    </div>

                    {/* ── 5. B-Tree vs LSM-Tree Comparison ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        B-Tree vs LSM-Tree: An Eight-Dimension Comparison
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Neither B-trees nor LSM-trees are universally better. B-trees tend to win on reads — one predictable path through a tree. LSM-trees tend to win on writes — sequential appends are faster than random page updates, particularly on spinning disks and high-throughput SSDs. The comparison below maps the trade-offs across the dimensions that matter most for system design.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            The choice between B-tree and LSM-tree is a multi-dimensional trade-off. Neither dominates on all axes. B-trees provide more predictable read latency and better lock-based transaction isolation (a key range can be locked on a single tree node). LSM-trees offer higher write throughput, lower write amplification, and lower disk fragmentation — particularly advantageous for write-heavy workloads, flash storage, and systems where compaction can be tuned independently.
                        </p>
                    )}

                    {/* Comparison table */}
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ borderBottom: `2px solid ${accentColor}33` }}>
                                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-primary)', fontWeight: 600, width: '22%' }}>Dimension</th>
                                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600, width: '39%' }}>LSM-Tree</th>
                                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-primary)', fontWeight: 600, width: '39%' }}>B-Tree</th>
                                </tr>
                            </thead>
                            <tbody>
                                {storageEngineComparison.map((row, i) => (
                                    <tr key={row.aspect} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}08`, borderBottom: `1px solid ${accentColor}20` }}>
                                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.85rem' }}>{row.aspect}</td>
                                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.lsmTree}</td>
                                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.bTree}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* ── 6. Beyond Primary Keys: Secondary Indexes ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Beyond Primary Keys: Secondary Indexes and Index Variants
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            A primary key index lets you find a row by its unique ID. But often you want to find all rows with a particular value in some other column — all orders placed on a certain date, all users in a certain city. That requires a secondary index: a separate index structure pointing to the rows that match each value. Secondary indexes can be built with either B-trees or LSM-trees. The difference lies in what the index stores: a reference back to the actual row (using the primary key or a heap pointer), or the full row data itself (a clustered index, where data and index are merged into one structure).
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Secondary indexes are non-unique: many rows may share the same secondary key value. The index value can be a reference to the row&apos;s location (heap file pointer or primary key), making lookups require a second read from the heap, or the full row data itself (clustered index — faster reads, but only one clustered index per table, and heavier write cost). A covering index stores <em>some</em> additional columns inside the leaf nodes — enough to answer specific queries entirely from the index, without touching the heap. This &quot;index-only scan&quot; eliminates an entire I/O round-trip for frequent query patterns.
                        </p>
                    )}

                    {/* Index types table */}
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                            <thead>
                                <tr style={{ borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Index Type', 'Mechanism', 'Strengths', 'Limitations', 'Used By'].map((h) => (
                                        <th key={h} style={{ textAlign: 'left', padding: '0.7rem 0.9rem', color: 'var(--text-primary)', fontWeight: 600 }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {indexTypes.map((row, i) => (
                                    <tr key={row.type} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}08`, borderBottom: `1px solid ${accentColor}20` }}>
                                        <td style={{ padding: '0.7rem 0.9rem', color: accentColor, fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{row.type}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.mechanism}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.strengths}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.limitations}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-muted)', lineHeight: 1.5, fontSize: '0.82rem' }}>{row.usedBy}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* ── 7. In-Memory Databases ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        In-Memory Databases: Speed Through Encoding Elimination
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            It seems obvious that an in-memory database is fast because it skips reading from disk. But here is the counterintuitive part: disk-based databases that are accessed frequently also mostly operate from memory, because the operating system keeps recently used disk blocks cached in RAM. The real speed advantage of in-memory databases is that they never have to convert their data into a form that can be written to disk. A Redis list is a native linked list in memory. A disk-based database has to encode that list as a sequence of bytes, write it to disk, and decode it back on every read. Eliminating that encoding overhead is where the speed comes from.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            The performance advantage of in-memory databases is not primarily about avoiding disk reads — the OS page cache already serves hot data from RAM for disk-based databases. The advantage is avoiding the overhead of encoding in-memory data structures into a disk-serializable format. In-memory databases can expose data structures impossible to implement efficiently with disk-based indexes: Redis priority queues, sorted sets, HyperLogLog counters. Durability options include battery-backed DRAM, periodic snapshots, append-only change logs (RAM Cloud&apos;s approach), and async replication. VoltDB, SingleStore, and Oracle TimesTen offer relational models in-memory; Redis and Memcached offer key-value stores with varying durability guarantees.
                        </p>
                    )}

                    {/* ── 8. Column-Oriented Storage ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Column-Oriented Storage: Analytics at Petabyte Scale
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Most databases store each row as a unit: all the columns of a given row are kept together on disk. This is great for OLTP — when you look up a customer by ID, you want all their data at once. But analytical queries work differently: you might want to sum the quantity column across 10 billion sales rows, touching only that one column and ignoring the other 99 columns in the table. Row storage forces you to load all 100 columns just to compute the one you care about. Column-oriented storage flips this: each column is stored separately. A query only reads the columns it actually uses. For data warehouses running over petabyte-scale fact tables, this is the difference between a query that takes seconds and one that takes hours.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Column-oriented (columnar) storage stores all values of each column contiguously rather than all columns of each row. A query accessing 4 of 100 columns only reads and decompresses those 4 column files. Columnar storage also compresses dramatically better: a single column contains homogeneous values of one type, and columns in fact tables often have low cardinality (e.g., a product_sk column in a billion-row sales table may have only 100,000 distinct values). Bitmap encoding creates one bitmap per distinct value; run-length encoding compresses runs of repeated bits. Columnar storage is used in Snowflake, BigQuery, Amazon Redshift, DuckDB, Apache Parquet, Apache Arrow, ORC, InfluxDB IOx, TimescaleDB, and others.
                        </p>
                    )}

                    {/* Column vs Row table */}
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ borderBottom: `2px solid ${accentColor}33` }}>
                                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-primary)', fontWeight: 600, width: '22%' }}>Dimension</th>
                                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: 'var(--text-primary)', fontWeight: 600, width: '39%' }}>Row-Oriented (OLTP)</th>
                                    <th style={{ textAlign: 'left', padding: '0.75rem 1rem', color: accentColor, fontWeight: 600, width: '39%' }}>Column-Oriented (OLAP)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {columnVsRow.map((row, i) => (
                                    <tr key={row.dimension} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}08`, borderBottom: `1px solid ${accentColor}20` }}>
                                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.85rem' }}>{row.dimension}</td>
                                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.rowOriented}</td>
                                        <td style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.columnOriented}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Compression callout */}
                    <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, marginBottom: '2rem' }}>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.95rem' }}>
                            <strong style={{ color: 'var(--text-primary)' }}>Bitmap compression example:</strong> A product_sk column with 100,000 distinct values in a billion-row table can be compressed into 100,000 bitmaps, each with one bit per row. A bitmap for product_sk = 69 has a 1 at every position where that product was sold, and 0 elsewhere. These bitmaps are typically sparse — run-length encoded (e.g., &quot;0, 4, 12, 2&quot; means &quot;4 zeros, 12 ones, 2 zeros&quot;). A WHERE product_sk IN (31, 68, 69) query loads three bitmaps and computes their bitwise OR — a single instruction on modern CPUs. Queries with AND predicates compute bitwise AND. Both operations work directly on compressed data without decoding it.
                        </p>
                    </div>

                    {/* ── 9. Vectorised Query Execution ── */}
                    {audience !== 'Layman' && (
                        <>
                            <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                                Query Execution: Compilation vs Vectorisation
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Two approaches optimise query execution over columnar data. <strong>Query compilation</strong> (used by HyperDB, LLVM-based systems): the query engine translates the SQL into native machine code via LLVM or similar, compiles it, and executes it directly on column-encoded data in memory. Overhead: compilation latency at query start. Upside: maximum CPU efficiency for long-running queries. <strong>Vectorised processing</strong> (used by DuckDB, Apache Arrow): the engine interprets the query but processes a batch of values at once rather than one row at a time. Fixed-set operators are built into the engine; the query passes arguments (e.g., a column + a constant) and receives a result batch. Both approaches exploit sequential memory access (CPU cache efficiency), tight inner loops (minimal branch mispredictions), SIMD instructions, and operating directly on compressed data.
                            </p>
                        </>
                    )}

                    {/* ── 10. Materialized Views and OLAP Cubes ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Materialized Views and OLAP Cubes
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Some analytical queries are run so often that computing them from raw data every time is wasteful. A materialized view is a precomputed copy of the query result, written to disk and updated whenever the underlying data changes. A data cube (or OLAP cube) takes this further: it precomputes aggregate values (total sales, average price) along every combination of dimensions — date, product, store, promotion, customer. Looking up &quot;total sales per store yesterday&quot; just reads a pre-computed cell rather than scanning billions of rows. The downside is reduced flexibility: you can only query along the pre-defined dimensions.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            A materialized view is an actual on-disk copy of a view&apos;s query result — unlike a virtual view, which re-executes its defining query on every read. When the underlying data changes, the materialized view must be updated (some databases do this automatically; others use external systems like Materialize). A data cube (OLAP cube) is a grid of pre-aggregated values grouped by combinations of dimensions. For a two-dimensional cube over date × product, each cell holds the SUM of net_price for that date-product combination. Totals along each axis allow O(1) lookups for aggregated metrics. Limitation: raw data cannot be queried along unanticipated dimensions (e.g., filtering by price range within the pre-computed cube). Most warehouses keep raw columnar data and use cubes only as a performance optimisation for the most common aggregations.
                        </p>
                    )}

                    {/* ── 11. Vector Embeddings and Semantic Search ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Vector Indexes: From Keywords to Semantics
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Traditional search indexes match exact words. But if a user types &quot;how do I cancel my account&quot; and a help article says &quot;terminating your subscription&quot;, an exact-match search finds nothing. Vector indexes solve this with semantic understanding: an embedding model converts every document into a list of thousands of numbers — a point in a high-dimensional space — such that documents about similar topics land near each other, regardless of the exact words used. Searching now means finding the stored document points closest to the query&apos;s point. Specialized index structures like HNSW (Hierarchical Navigable Small World) navigate this space efficiently, finding approximate nearest neighbours in milliseconds across millions of documents.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Vector embeddings translate documents (or images, audio) into high-dimensional floating-point vectors via neural network embedding models (Word2Vec, BERT, GPT, multimodal models). Vectors near each other in the embedding space are semantically similar. A vector index stores these embeddings and supports nearest-neighbour queries: given a query vector, find the k stored vectors with the smallest cosine similarity or Euclidean distance. Three main index types: <strong>flat indexes</strong> — brute-force comparison, exact but O(n) per query; <strong>IVF (Inverted File) indexes</strong> — cluster vectors into centroid partitions, compare the query only against vectors in nearby clusters (approximate, controllable accuracy vs speed trade-off via probe count); <strong>HNSW (Hierarchical Navigable Small World)</strong> — layered graph where each layer is progressively denser; queries start at the sparse top layer and descend, following edges to nearer vectors. HNSW is approximate but typically provides the best accuracy/speed trade-off. Used by pgvector, Pinecone, Weaviate, Qdrant, and Meta&apos;s FAISS library.
                        </p>
                    )}

                    <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, marginBottom: '2.5rem' }}>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.95rem' }}>
                            <strong style={{ color: 'var(--text-primary)' }}>Full-text search and vector search are structurally related:</strong> a full-text inverted index treats each term as a dimension — a document containing term <em>x</em> has value 1 in dimension <em>x</em>. Finding documents containing both &quot;red&quot; and &quot;apples&quot; is a query for a 1 in both the <em>red</em> dimension and the <em>apples</em> dimension — computed as a bitwise AND of two postings-list bitmaps. Lucene (used by Elasticsearch and Solr) stores terms in SSTable-like sorted files, merged in the background using the same log-structured approach as RocksDB. Vector search generalises this: each dimension is a continuous floating-point value, not a binary term membership. The index structure changes from a sorted term→postings-list map to a nearest-neighbour graph, but the conceptual goal — efficiently finding similar documents — is the same.
                        </p>
                    </div>

                    {/* ── Mental Models ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Six Mental Models Worth Keeping
                    </h2>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
                        {mentalModels.map((item) => (
                            <div key={item.num} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', alignItems: 'flex-start' }}>
                                    <span style={{ color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0 }}>{item.num}</span>
                                    <div style={{ color: 'var(--text-primary)', fontWeight: 600, lineHeight: 1.4 }}>{item.title}</div>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.92rem' }}>{item.body}</p>
                            </div>
                        ))}
                    </div>

                    {/* ── Series footer ── */}
                    <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, marginBottom: '3rem' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0 0 0.5rem 0', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Part of the DDIA Series
                        </p>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                            This article covers Chapter 4 of <em>Designing Data-Intensive Applications</em> (2nd ed.) by Martin Kleppmann. The series distils each chapter into audience-aware reading notes across three levels: conceptual overview (Layman), architectural context (Reviewer), and engineering detail (Engineer).
                        </p>
                    </div>

                    {/* ── Prev / Next navigation ── */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', paddingBottom: '4rem' }}>
                        <Link
                            href="/knowledge/ddia-ch3-data-models"
                            style={{ color: accentColor, textDecoration: 'none', fontSize: '0.95rem', fontWeight: 500 }}
                        >
                            ← Ch.3: Data Models &amp; Query Languages
                        </Link>
                        <Link
                            href="/knowledge"
                            style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.95rem' }}
                        >
                            Back to Knowledge Hub →
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
