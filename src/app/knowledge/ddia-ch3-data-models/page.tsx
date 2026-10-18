'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh3DataModels() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const modelComparison = [
        { model: 'Relational', bestFor: 'Many-to-one and many-to-many joins, structured records', weakAt: 'Deeply nested trees, complex graph traversal', queryLang: 'SQL', examples: 'PostgreSQL, MySQL, SQLite' },
        { model: 'Document', bestFor: 'Self-contained tree-shaped objects, schema flexibility', weakAt: 'Many-to-many relationships, cross-document joins', queryLang: 'MQL, JSONPath, $lookup', examples: 'MongoDB, CouchBase, Firestore' },
        { model: 'Graph', bestFor: 'Dense many-to-many relationships, variable-depth traversal', weakAt: 'Large tabular aggregations, simple key-value access', queryLang: 'Cypher, SPARQL, Gremlin', examples: 'Neo4j, Amazon Neptune, KùzuDB' },
        { model: 'Event Log', bestFor: 'Append-heavy writes, full auditability, multiple read views', weakAt: 'Low-latency direct reads (needs materialised views)', queryLang: 'Stream processing (Flink, Kafka Streams)', examples: 'Kafka, Datomic, EventStoreDB' },
    ];

    const normalisationTradeoffs = [
        { aspect: 'Write speed', normalised: 'Faster — one copy to update', denormalised: 'Slower — every copy must be updated' },
        { aspect: 'Read speed', normalised: 'Slower — requires joins', denormalised: 'Faster — data is co-located' },
        { aspect: 'Consistency risk', normalised: 'None — one source of truth', denormalised: 'High — copies can diverge' },
        { aspect: 'Storage cost', normalised: 'Lower — no duplication', denormalised: 'Higher — data repeated per record' },
        { aspect: 'Best fit', normalised: 'OLTP systems, frequently updated data', denormalised: 'Analytics, rarely-changing dimensions, caches' },
    ];

    const queryLanguages = [
        { lang: 'SQL', paradigm: 'Declarative', scope: 'Relational + graph (via WITH RECURSIVE)', note: 'Industry standard; optimiser can parallelise freely' },
        { lang: 'Cypher / GQL', paradigm: 'Declarative', scope: 'Property graphs', note: 'Pattern-matching syntax; 4 lines for what SQL needs 31' },
        { lang: 'SPARQL', paradigm: 'Declarative', scope: 'Triple-stores (RDF)', note: 'Predates Cypher; Cypher borrowed its pattern syntax' },
        { lang: 'Datalog', paradigm: 'Declarative (rule-based)', scope: 'Relational + recursive graphs', note: 'Subset of Prolog; used by Datomic, LinkedIn LIquid' },
        { lang: 'GraphQL', paradigm: 'Declarative (client-defined shape)', scope: 'API layer over any backend', note: 'No recursive queries — intentional DoS prevention' },
        { lang: 'MongoDB Aggregation', paradigm: 'Imperative pipeline', scope: 'Document collections', note: 'JSON-based; $match/$group/$lookup pipeline stages' },
    ];

    const eventSourcingPoints = [
        { num: '01', title: 'Auditability by default', body: 'The event log is a complete, ordered record of every change. Invaluable in regulated industries (finance, healthcare) where you must answer "what happened and when?"' },
        { num: '02', title: 'Multiple read-optimised views', body: 'The same event log can derive many materialised views — one for a customer confirmation page, one for an organiser dashboard, one for a badge printer — each tailored to its query pattern.' },
        { num: '03', title: 'Reproducibility', body: 'Materialised views are recomputed deterministically from the event log. Bug in a view? Delete it and rebuild from scratch. Impossible with mutable state.' },
        { num: '04', title: 'High write throughput', body: 'Appending to a log is sequential — fast and simple. Downstream consumers catch up asynchronously without blocking the write path.' },
        { num: '05', title: 'Reversibility', body: 'An erroneous event is corrected by a subsequent compensating event. In traditional databases, a committed UPDATE or DELETE is very hard to reverse.' },
        { num: '06', title: 'Evolvability', body: 'Add a new feature by building a new materialised view from the existing log — no changes to the write path. Old events remain untouched.' },
    ];

    const mentalModels = [
        { num: '01', title: 'The data model shapes how you think, not just what you store', body: 'Kleppmann opens with Wittgenstein: "The limits of my language mean the limits of my world." Choosing the relational model makes you think in tables and joins. Choosing the graph model makes you think in vertices and traversals. The model is a cognitive framework, not just a storage format.' },
        { num: '02', title: 'Declarative languages beat imperative traversal almost always', body: 'SQL, Cypher, SPARQL, and Datalog let you describe the pattern you want. The query engine decides how — and can exploit indexes, parallelism, and join order optimisations you\'d never implement by hand.' },
        { num: '03', title: 'Normalise/denormalise is a read-write trade-off, not a moral judgment', body: 'Neither is universally better. Denormalise things that change infrequently; normalise things that change often. Twitter stores only post IDs in its materialised timeline (normalised) but pre-computes the fan-out (denormalised graph). Both in the same system.' },
        { num: '04', title: 'Graph query expressiveness: 4 lines vs 31 lines', body: 'Finding people born in the US who now live in Europe takes 4 lines of Cypher and 31 lines of SQL WITH RECURSIVE. The right data model for the problem eliminates complexity, not just code volume.' },
        { num: '05', title: 'Event sourcing flips the data model question', body: 'All other models answer "how should I store current state?" Event sourcing asks "what if I only stored immutable facts about what happened?" Current state becomes a derived view — one of many possible views of the same event history.' },
        { num: '06', title: 'Document and relational models are converging in practice', body: 'PostgreSQL has jsonb and full JSON operators. MongoDB has $lookup joins and secondary indexes. The implementations are blurring. The conceptual distinction — locality and schema-on-read vs joins and schema-on-write — remains useful for making design decisions.' },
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
                            DDIA · Ch.3
                        </span>
                        <span style={{ background: '#f59e0b20', color: '#f59e0b', padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, border: '1px solid #f59e0b40' }}>
                            Data &amp; Systems
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>22 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Data Models and Query Languages: Relational, Document, Graph, and Beyond
                    </h1>

                    {/* Audience-aware lead */}
                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Every database you choose is a bet on the shape of your data. Chapter 3 of <em>Designing Data-Intensive Applications</em> (2nd ed.) surveys that bet: should you store rows in tables, documents as JSON, or vertices in a graph? The answer isn't about which database is "best" — it's about which model makes your most important queries natural rather than painful.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Chapter 3 covers the full data model landscape: the object-relational impedance mismatch and ORM limitations, document model locality and schema-on-read, normalisation vs denormalisation trade-offs with the Twitter timeline as a worked case study, star/snowflake/OBT analytics schemas, property graphs with Cypher, triple-stores with SPARQL, Datalog's recursive relational queries, GraphQL's intentional constraints, and event sourcing/CQRS as a write-optimised primitive with derived materialised views.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                The chapter maps the design space: relational (declarative SQL, JOIN-native, schema-on-write) vs document (JSON locality, schema-on-read, one-to-many trees, weak join support) vs graph (property graph: vertices + typed edges + jsonb properties; Cypher MATCH with <code style={{ fontFamily: 'monospace', fontSize: '0.85em', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>*0..</code> variable-depth traversal vs 31-line SQL WITH RECURSIVE CTE) vs event sourcing (append-only log → deterministic materialised views; CQRS; command validated before becoming fact). Key trade-off axis: normalisation (fast writes, joins on read) vs denormalisation (fast reads, consistency burden on writes).
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. Layered abstraction */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Data Models as Cognitive Frameworks
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Kleppmann opens with a quote from Wittgenstein: <em>"The limits of my language mean the limits of my world."</em> The point is that data models are not just storage formats — they shape how you think about a problem. If you model your data as relational tables, you naturally think in rows, columns, and joins. If you use a graph, you think in connections and traversals. Choosing the wrong model doesn't just make queries harder — it makes certain problems invisible.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Most applications are built by layering data models: the application layer models the world as objects; those map to JSON documents, relational tables, or graph vertices; the storage engine represents those as B-tree pages or LSM segments; hardware represents those as electrical signals. Each layer hides complexity below via a clean abstraction. The key question at the application-to-storage boundary — which model to use — is the subject of this chapter. The critical insight: <strong style={{ color: 'var(--text-primary)' }}>no model is universally superior</strong>. Each expresses certain query patterns naturally and makes others awkward.
                            </p>
                        )}

                        {/* 2. Relational */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            The Relational Model: Dominant for Sixty Years
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Edgar Codd proposed the relational model in 1970. By the mid-1980s it had won the database wars and it still dominates today. The reason isn't that tables are the most natural way to think about data — it's that SQL is <em>declarative</em>: you tell the database <em>what</em> you want, and it figures out <em>how</em> to retrieve it efficiently. The NoSQL wave of the 2010s tried to replace SQL but mostly ended up adding SQL-like features back. The two worlds have converged.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                The relational model's durability comes from SQL being declarative: you specify the result pattern, and the query optimiser determines the execution strategy — which indexes to use, whether to parallelise, in which order to execute joins. This separation enables performance improvements without changing query syntax. The NoSQL movement introduced schema flexibility and new data models, but most NoSQL systems have since added joins, secondary indexes, and declarative query languages. Relational databases added JSON column types. The implementations are converging even as the conceptual models remain distinct.
                            </p>
                        )}

                        {/* ORM callout */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '2rem', marginTop: '1.5rem' }}>
                            <p style={{ margin: '0 0 0.4rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>The Object-Relational Impedance Mismatch</p>
                            {audience === 'Layman' ? (
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    Application code works with objects — a <code style={{ fontFamily: 'monospace', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>User</code> with a list of <code style={{ fontFamily: 'monospace', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>positions</code>. Relational databases work with flat tables. Translating between the two on every read and write is friction. ORMs (like ActiveRecord, Hibernate) reduce boilerplate — but introduce their own failure modes: the N+1 query problem, auto-generated schemas that confuse data engineers, and poor support for non-relational databases.
                                </p>
                            ) : (
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    ORMs reduce translation boilerplate but don't eliminate the mismatch. Key failure modes: <strong>N+1 queries</strong> (fetch N rows, then N separate queries for related data instead of one JOIN); <strong>schema drift</strong> (ORM-generated schemas tuned for the ORM, not for direct SQL users); <strong>analytics blindspot</strong> (ORMs target OLTP — data engineers still work with the raw schema); <strong>join impedance</strong> at scale (ORMs make lazy loading easy, masking expensive query patterns).
                                </p>
                            )}
                        </div>

                        {/* 3. Document model */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Document Model: Locality and Schema Flexibility
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                A JSON document stores a complete object in one place — a résumé with positions, education, and contact info all nested together. When your application needs the whole thing, one read gets it all. Compare this to the relational version: five tables, four joins. JSON is better for data you always fetch together. The trade-off: if you need to reference the same piece of data from multiple documents (like the same company on two résumés), JSON gets awkward and you handle the duplication yourself.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                The document model fits naturally when data has a <em>tree structure of one-to-many relationships</em> typically loaded as a unit. JSON has better <strong style={{ color: 'var(--text-primary)' }}>data locality</strong>: all related data co-located, retrieved in one read. The relational technique of shredding a document into multiple tables introduces join overhead for queries that need the whole tree. Limitations surface at many-to-many relationships — document databases lack native join support (or have limited syntax like MongoDB's <code style={{ fontFamily: 'monospace', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>$lookup</code>), and absence of foreign key constraints means consistency must be managed in application code.
                            </p>
                        )}

                        {/* Schema-on-read vs write cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: accentColor, marginBottom: '0.5rem' }}>Schema-on-Write (Relational)</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>Every row must conform to the column definitions at insert time. Schema is explicit documentation. Errors surface immediately. Migration required to change structure — but <code style={{ fontFamily: 'monospace' }}>ALTER TABLE ADD COLUMN</code> with a <code style={{ fontFamily: 'monospace' }}>NULL</code> default is usually fast.</p>
                            </div>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: '#f59e0b', marginBottom: '0.5rem' }}>Schema-on-Read (Document)</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>Arbitrary JSON accepted at write time; the application interprets structure at read time. "Schemaless" is a misnomer — the schema is implicit in the reading code. Useful when objects are genuinely heterogeneous or the schema is controlled by an external system.</p>
                            </div>
                        </div>

                        {/* 4. Normalisation */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Normalisation vs Denormalisation
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                <em>Normalisation</em> means storing each fact exactly once and referencing it by ID. <em>Denormalisation</em> means copying data to avoid a join. Normalised data is easier to keep consistent but slower to read. Denormalised data is faster to read but needs careful updates. Twitter's materialised timeline is a masterclass in the trade-off: the fan-out is pre-computed (denormalised), but post content and like counts are fetched live (normalised) because they change too frequently to duplicate at scale.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                The normalisation/denormalisation axis is the central read-write performance trade-off in data modelling. Normalised data — each fact stored once, referenced by ID — is faster to write, consistent by construction, but requires joins on every read. Denormalised data co-locates copies for fast reads but creates consistency obligations: when the original changes, all copies must be updated atomically or the system becomes inconsistent. The Twitter timeline case study is instructive: the precomputed fan-out (denormalised) avoids expensive join-on-read at 2M reads/sec, but post content and like counts are deliberately kept normalised because they mutate too frequently for duplication to be practical.
                            </p>
                        )}

                        {/* Normalisation table */}
                        <div style={{ marginBottom: '2rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.87rem' }}>
                                <thead>
                                    <tr>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: 'var(--text-muted)', fontWeight: 600, fontFamily: 'var(--font-display)', width: '22%' }}>Dimension</th>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: accentColor, fontWeight: 600, fontFamily: 'var(--font-display)', width: '39%' }}>Normalised</th>
                                        <th style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: '#f59e0b', fontWeight: 600, fontFamily: 'var(--font-display)', width: '39%' }}>Denormalised</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {normalisationTradeoffs.map((row, i) => (
                                        <tr key={row.aspect} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}05` }}>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.82rem', borderBottom: '1px solid var(--border-subtle)' }}>{row.aspect}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.normalised}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.denormalised}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Star schema callout */}
                        {audience !== 'Layman' && (
                            <div className="glass-panel" style={{ borderColor: `${accentColor}22`, marginBottom: '2rem' }}>
                                <p style={{ margin: '0 0 0.3rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Analytics Schemas: Star, Snowflake, One Big Table</p>
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    Data warehouses use denormalisation aggressively. The <strong>star schema</strong> centres on a fact table (one row per event) surrounded by dimension tables (who/what/where/when/why). The <strong>snowflake schema</strong> normalises dimensions into sub-dimensions — more correct, but harder for analysts. <strong>One Big Table (OBT)</strong> folds dimension data directly into the fact table, eliminating all joins. OBT is viable for analytics because historical facts don't change — the consistency risk of denormalisation disappears.
                                </p>
                            </div>
                        )}

                        {/* 5. Graph models */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Graph Models: When Many-to-Many Is the Whole Point
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Social networks, knowledge graphs, fraud detection, road networks — all share the same structure: things connected by relationships. Graph databases model this directly: each thing is a <em>vertex</em> and each connection is an <em>edge</em>. The power is in traversal: "find all people born in the US who now live in Europe" is a natural graph query. In SQL it requires a 31-line recursive query. In Cypher (the graph query language) it's 4 lines.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                When many-to-many relationships are pervasive and connections carry semantic meaning, the property graph model is the natural fit. In the <strong style={{ color: 'var(--text-primary)' }}>labeled property graph</strong> model, each vertex has a unique ID, a label, and a jsonb property map; each edge has a tail vertex, head vertex, a relationship label, and its own properties. Two indexes on <code style={{ fontFamily: 'monospace', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>tail_vertex</code> and <code style={{ fontFamily: 'monospace', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>head_vertex</code> enable efficient bidirectional traversal. The edges table is the many-to-many join table from relational theory, generalised to support heterogeneous relationship types in a single structure.
                            </p>
                        )}

                        {/* Cypher example */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}06`, marginBottom: '2rem', marginTop: '1.5rem' }}>
                            <p style={{ margin: '0 0 0.5rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem' }}>Cypher: Find people born in the US who now live in Europe</p>
                            <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.7, overflowX: 'auto', background: 'var(--card-inset-bg)', padding: '0.85rem 1rem', borderRadius: '6px', border: '1px solid var(--card-inset-border)' }}>{`MATCH
  (person) -[:BORN_IN]->  () -[:WITHIN*0..]-> (:Location {name:'United States'})
  (person) -[:LIVES_IN]-> () -[:WITHIN*0..]-> (:Location {name:'Europe'})
RETURN person.name`}</pre>
                            <p style={{ margin: '0.6rem 0 0', color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5 }}>
                                <code style={{ fontFamily: 'monospace', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>*0..</code> means "follow zero or more WITHIN edges" — traversing any depth of geographic hierarchy. The equivalent SQL WITH RECURSIVE CTE is 31 lines.
                            </p>
                        </div>

                        {/* Triple-store callout (Reviewer/Engineer only) */}
                        {audience !== 'Layman' && (
                            <div className="glass-panel" style={{ borderColor: `${accentColor}22`, marginBottom: '2rem' }}>
                                <p style={{ margin: '0 0 0.3rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Triple-Stores and SPARQL</p>
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    The triple-store model stores data as <em>subject–predicate–object</em> triples. <code style={{ fontFamily: 'monospace', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>(lucy, marriedTo, alain)</code> — object is a vertex — is an edge. <code style={{ fontFamily: 'monospace', background: 'var(--card-inset-bg)', padding: '1px 4px', borderRadius: '3px' }}>(lucy, birthYear, 1989)</code> — object is a literal — is a vertex property. SPARQL predates Cypher; Cypher borrowed its pattern-matching syntax. Triple-stores originated with the Semantic Web project; their legacy lives on in knowledge graphs (Google, Wikidata), JSON-LD, and biomedical ontologies.
                                </p>
                            </div>
                        )}

                        {/* 6. Query languages */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Query Languages: Declarative vs Imperative
                        </h2>

                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            {audience === 'Layman'
                                ? 'In a declarative query, you describe the result you want and let the database figure out how to get it efficiently. Declarative languages are almost always better: they\'re shorter, and the database engine can automatically use the best available strategy — including parallelism you\'d never implement yourself.'
                                : 'Declarative languages expose only the result specification to the query optimiser, which can exploit indexes, choose join algorithms, and parallelise execution freely without any changes to the query. Imperative traversal code fixes the execution strategy at write time. The performance gap is significant at scale.'}
                        </p>

                        <div style={{ marginBottom: '2rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                <thead>
                                    <tr>
                                        {['Language', 'Paradigm', 'Scope', 'Note'].map((h) => (
                                            <th key={h} style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: 'var(--text-muted)', fontWeight: 600, fontFamily: 'var(--font-display)' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {queryLanguages.map((row, i) => (
                                        <tr key={row.lang} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}05` }}>
                                            <td style={{ padding: '0.55rem 0.75rem', color: accentColor, fontWeight: 600, borderBottom: '1px solid var(--border-subtle)', fontFamily: 'var(--font-display)', fontSize: '0.82rem' }}>{row.lang}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.paradigm}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.scope}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.82rem' }}>{row.note}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* GraphQL note */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}22`, marginBottom: '2.5rem' }}>
                            <p style={{ margin: '0 0 0.3rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>GraphQL: API Query Language, Not a Graph Database Language</p>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                Despite the name, GraphQL is not a graph database query language. It lets clients specify exactly which fields they need and get back a JSON document matching that shape — no over-fetching. Its deliberate restrictions (no recursive queries, no arbitrary search) prevent clients from issuing denial-of-service-inducing traversals. GraphQL can be implemented over any backend — relational, document, or graph.
                            </p>
                        </div>

                        {/* 7. Event sourcing */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Event Sourcing and CQRS: Writing Facts, Deriving State
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                All the models above store <em>current state</em>. Event sourcing stores <em>what happened</em>: an immutable log of events. "Conference created", "seats reserved", "booking cancelled" — each event is timestamped and never modified. Current state is derived by replaying the log. The same log can power many different views simultaneously. If a view has a bug, delete it and recompute from scratch — that's impossible with traditional mutable state.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Event sourcing stores every state change as an immutable, append-only event. Current state is derived by processing the event log sequentially. CQRS (Command Query Responsibility Segregation) separates the write path (event log) from the read path (materialised views), allowing each to be optimised independently. A command is validated first; only if valid does it become a fact appended to the log — the log contains only valid events, and consumers cannot reject events. Events are named in the past tense (<em>booking_payment_confirmed</em>, not <em>confirm_booking</em>) because they record completed facts.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            {eventSourcingPoints.map((p) => (
                                <div key={p.num} className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', borderColor: `${accentColor}22` }}>
                                    <span style={{ fontFamily: 'var(--font-display)', color: accentColor, fontSize: '0.85rem', fontWeight: 700, minWidth: '1.8rem', paddingTop: '0.1rem' }}>{p.num}</span>
                                    <div>
                                        <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.2rem' }}>{p.title}</strong>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{p.body}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 8. Model comparison table */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Choosing Your Data Model
                        </h2>

                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            {audience === 'Layman'
                                ? 'No model wins in all situations. The question is: what does your data look like, and what queries will you run most often? Trees favour documents, tables with complex relationships favour relational, dense connections favour graphs, and high write throughput with audit requirements favours event logs.'
                                : 'Model selection should be driven by the dominant relationship structure in your data and the query patterns that matter most. These models are not mutually exclusive — PostgreSQL\'s jsonb, recursive CTEs, and event log tables can coexist in the same database. Knowing what each model optimises for is what lets you use that convergence intentionally.'}
                        </p>

                        <div style={{ marginBottom: '2.5rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                <thead>
                                    <tr>
                                        {['Model', 'Best for', 'Weak at', 'Query language', 'Examples'].map((h) => (
                                            <th key={h} style={{ textAlign: 'left', padding: '0.6rem 0.75rem', borderBottom: `2px solid ${accentColor}33`, color: 'var(--text-muted)', fontWeight: 600, fontFamily: 'var(--font-display)' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {modelComparison.map((row, i) => (
                                        <tr key={row.model} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}05` }}>
                                            <td style={{ padding: '0.55rem 0.75rem', color: accentColor, fontWeight: 700, borderBottom: '1px solid var(--border-subtle)', fontFamily: 'var(--font-display)', fontSize: '0.82rem' }}>{row.model}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.bestFor}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)' }}>{row.weakAt}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)', fontFamily: 'monospace', fontSize: '0.8rem' }}>{row.queryLang}</td>
                                            <td style={{ padding: '0.55rem 0.75rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.82rem' }}>{row.examples}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mental models */}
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
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the DDIA series.</strong> These notes distil <em>Designing Data-Intensive Applications</em> (2nd ed.) by Martin Kleppmann — the definitive guide to the trade-offs behind databases, messaging systems, and distributed architectures. Chapter 3 covers the data model and query language landscape; later chapters go deeper on storage engines, encoding, replication, and distributed transactions.
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/ddia-ch2-nonfunctional-requirements" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Previous</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem' }}>Ch.2: Nonfunctional Requirements</p>
                                </div>
                            </Link>
                            <Link href="/knowledge" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'right' }}>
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
