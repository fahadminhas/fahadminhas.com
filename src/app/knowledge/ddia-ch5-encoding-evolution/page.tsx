'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh5EncodingEvolution() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const encodingFormats = [
        {
            format: 'Language-specific (Java Serializable, Python pickle)',
            compact: '❌ No',
            schemaEvolution: '❌ Afterthought',
            crossLanguage: '❌ Tied to one language',
            humanReadable: '✓ N/A',
            bestFor: 'Transient caching only — never use for storage or inter-service comms',
        },
        {
            format: 'JSON / XML / CSV',
            compact: '~ Medium',
            schemaEvolution: '~ Manual discipline required',
            crossLanguage: '✓ Universal',
            humanReadable: '✓ Yes',
            bestFor: 'External / public APIs, data interchange between organisations',
        },
        {
            format: 'JSON Schema / XML Schema',
            compact: '~ Medium',
            schemaEvolution: '~ Complex to evolve correctly',
            crossLanguage: '✓ Universal',
            humanReadable: '✓ Yes',
            bestFor: 'OpenAPI specs, Confluent Schema Registry, validated data contracts',
        },
        {
            format: 'Protocol Buffers (protobuf)',
            compact: '✓ ~33 bytes vs 81 JSON',
            schemaEvolution: '✓ Field tags + required/optional rules',
            crossLanguage: '✓ Code-gen for 10+ languages',
            humanReadable: '❌ Binary',
            bestFor: 'gRPC services, high-throughput internal APIs, mobile payloads',
        },
        {
            format: 'Apache Avro',
            compact: '✓ ~32 bytes — most compact',
            schemaEvolution: '✓ Writer/reader schema resolution',
            crossLanguage: '✓ Code-gen + dynamic schemas',
            humanReadable: '❌ Binary',
            bestFor: 'Kafka topics, Hadoop/data lake pipelines, dynamically generated schemas',
        },
        {
            format: 'Cap\'n Proto / FlatBuffers',
            compact: '✓ Zero-copy — no encode/decode step',
            schemaEvolution: '✓ Field tags like protobuf',
            crossLanguage: '✓ Code-gen',
            humanReadable: '❌ Binary',
            bestFor: 'Latency-critical systems; memory-mapped storage; game engines',
        },
    ];

    const compatibilityRules = [
        { format: 'Protocol Buffers', addField: '✓ Safe — old code ignores unknown tag', removeField: '⚠️ Safe only if field was optional; never reuse the tag number', changeType: '⚠️ Some safe (int32→int64); truncation risk if narrowing', renameField: '✓ Safe — wire format uses tag numbers, not names' },
        { format: 'Apache Avro', addField: '✓ Safe if new field has a default value', removeField: '✓ Safe only if removed field had a default value', changeType: '✓ Safe if Avro can convert between types', renameField: '✓ Backward compatible via aliases in reader schema; not forward compatible' },
        { format: 'JSON / REST', addField: '✓ Safe — receivers ignore unknown fields (by convention)', removeField: '⚠️ Risk if clients depend on the field', changeType: '⚠️ Risk of breakage — no type enforcement in JSON itself', renameField: '❌ Breaking change — maintain old name for backward compat' },
    ];

    const datafowModes = [
        {
            num: '01',
            title: 'Dataflow through databases',
            body: 'Writing to a database is encoding; reading back is decoding. The writer and reader are often different versions of the same application — especially during rolling upgrades. A value written by new code may be read by old code. This requires forward compatibility (old code can read new data). The classic trap: old code reads a record, decodes it into a model object (losing unknown fields), then writes it back — silently dropping fields added by the newer version. The database must be treated as "sending a message to your future self."',
        },
        {
            num: '02',
            title: 'Dataflow through services (REST and RPC)',
            body: 'Clients and servers are typically deployed independently. The convention is to upgrade servers first, then clients — so servers must be backward compatible (able to read old client requests) and clients must be forward compatible (able to read new server responses). REST uses HTTP natively: URL paths, HTTP verbs, JSON bodies. gRPC uses Protocol Buffers over HTTP/2. Compatibility is inherited from the encoding format. For cross-organisational APIs, compatibility must be maintained indefinitely — the provider cannot force clients to upgrade.',
        },
        {
            num: '03',
            title: 'Dataflow through workflow engines',
            body: 'Workflow engines like Temporal and Restate provide durable execution: exactly-once semantics for multi-step service workflows. If a task fails midway, the framework replays only the failed step, using logged results for previously completed RPC calls. This requires strict determinism — non-deterministic code (random numbers, system clocks, unordered maps) will produce different results on replay. Workflow code must never be modified in place; deploy a new version and let in-flight workflows complete on the old one.',
        },
        {
            num: '04',
            title: 'Dataflow through message brokers',
            body: 'Message brokers (Kafka, RabbitMQ, Amazon Kinesis, Google Pub/Sub) decouple senders from receivers via an intermediary. The sender publishes to a topic or queue; one or more consumers receive asynchronously without a direct network connection. This provides buffering (handle slow consumers), automatic redelivery (if a consumer crashes), fan-out (one message to many subscribers), and service discovery (senders need not know receiver addresses). The encoding format is the contract — use protobuf/Avro with a schema registry to enforce compatibility across producer and consumer versions.',
        },
    ];

    const rpcProblems = [
        { num: '01', title: 'Unpredictable failure modes', body: 'A local call either succeeds or throws an exception. A network call can also time out — leaving you with no way to know if the request arrived. Did it get processed? Was the response just lost? Local calls never have this ambiguity.' },
        { num: '02', title: 'Retry-induced duplication', body: 'If you retry a timed-out request and the original did get through, the action executes twice. Local calls never have this problem. RPC systems require idempotence — designing operations so that calling them multiple times with the same input produces the same result as calling once.' },
        { num: '03', title: 'Variable latency', body: 'A local call takes nanoseconds. A network call might take 0.5ms on a good day and 30 seconds when the network is congested. Treating them identically leads to slow and fragile code.' },
        { num: '04', title: 'Parameter encoding cost', body: 'Local calls pass object references (pointers). Network calls must encode every parameter as bytes. Large mutable objects — easy to pass locally — become expensive to serialise repeatedly.' },
        { num: '05', title: 'Cross-language type impedance', body: 'A gRPC service may be implemented in Go and called from Python. Integer types, null semantics, and floating-point behaviour differ across languages. JavaScript cannot correctly represent integers > 2⁵³ — a problem Twitter discovered when its post IDs exceeded this limit.' },
    ];

    const mentalModels = [
        { num: '01', title: 'Data outlives code — plan for it', body: 'You can redeploy an application in minutes, replacing all running instances. You cannot redeploy a database. Data written five years ago with an old schema will still be there when you read it today. Schema evolution is not an edge case — it is the normal operating condition of any system that persists data.' },
        { num: '02', title: 'Binary schema formats are not just about bytes', body: 'Protocol Buffers and Avro are ~2.5× smaller than JSON for the same record. But the real win is not compactness — it is the schema as living documentation and the ability to enforce backward/forward compatibility mechanically in CI before anything reaches production.' },
        { num: '03', title: 'Avro and Protobuf solve the same problem differently', body: 'Protobuf uses field tag numbers embedded in each encoded record — the schema can change the field name, but never the tag. Avro uses no tags — the schema must be transmitted alongside (or negotiated), and decoding uses the writer/reader schema pair. Protobuf is more self-contained; Avro is better for dynamically generated schemas (e.g., dumping a relational database where column names come from a query).' },
        { num: '04', title: 'Rolling upgrades make forward compatibility mandatory', body: 'During a rolling upgrade, old-code nodes and new-code nodes run simultaneously. A message written by new code will be read by old code — requiring forward compatibility (old code reads new data). This is why "just ignore unknown fields" is a hard requirement, not a nice-to-have. Avro and Protobuf handle this mechanically. JSON relies on developer discipline.' },
        { num: '05', title: 'RPC is not a local call — stop pretending it is', body: 'The entire history of distributed systems RPC — CORBA, EJB, DCOM, SOAP — failed partly because they tried to make network calls look like local function calls (location transparency). This hides the fundamental differences: network calls fail in new ways, have variable latency, require idempotence, and cross language boundaries. REST succeeds partly because it treats network transfer as its own distinct thing.' },
        { num: '06', title: 'Message brokers are decoupling, not just async delivery', body: 'The key property of a message broker is not that delivery is asynchronous — it is that the sender does not need to know who the receiver is, where they are, or even whether they are running. This enables fan-out (one producer, many consumers), absorbing traffic spikes (broker buffers), and independent deployment of producers and consumers — the foundation of event-driven architectures.' },
    ];

    const avroProtobufCode = `// Protocol Buffers schema (proto3)
message Person {
  string user_name     = 1;
  int64  favorite_num  = 2;
  repeated string interests = 3;
}
// Encoded: 33 bytes. Field names absent — only tag numbers on wire.

// Avro IDL schema
record Person {
  string                   userName;
  union { null, long } favoriteNumber = null;
  array<string>            interests;
}
// Encoded: 32 bytes. No tags — schema must be known to decode.`;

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
                            DDIA · Ch.5
                        </span>
                        <span style={{ background: '#f59e0b20', color: '#f59e0b', padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, border: '1px solid #f59e0b40' }}>
                            Data &amp; Systems
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>24 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Encoding and Evolution: How Data Survives Schema Changes
                    </h1>

                    {/* Audience-aware lead */}
                    <div className="glass-panel" style={{ maxWidth: '700px', borderLeft: `4px solid ${accentColor}` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                                Every application changes over time — new fields get added, old ones removed, the structure of data shifts. But data stored in a database or sent over a network doesn&apos;t update automatically when code does. This article explores the engineering challenge of making sure new and old versions of an application can always understand each other&apos;s data — a property called compatibility — and the encoding formats (JSON, Protocol Buffers, Avro) that either help or hurt your ability to evolve systems safely.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                                {audience === 'Reviewer'
                                    ? 'Chapter 5 of DDIA 2nd ed. distilled: the two compatibility directions (backward and forward) and why rolling upgrades make both mandatory; encoding format taxonomy from language-specific serialisers to JSON/XML/CSV to binary schema-driven formats (Protocol Buffers, Apache Avro); schema evolution rules for each format; Avro writer/reader schema resolution; the four dataflow modes (databases, REST/RPC services, workflow engines, message brokers); the fundamental problems with RPC; durable execution frameworks (Temporal, Restate) and exactly-once semantics; event-driven architectures with message brokers and the actor model.'
                                    : 'Backward compatibility: new code reads old data. Forward compatibility: old code reads new data. Rolling upgrades require both simultaneously. Encoding formats: language-specific (avoid), JSON/XML/CSV (text, type ambiguity, optional schema), binary JSON variants (MessagePack etc. — modest saving, no schema), Protocol Buffers (field tags 1/2/3 → compact varint encoding, ~33 bytes; add/remove fields safely if optional; never reuse tag numbers), Apache Avro (no tags, 32 bytes, writer + reader schema resolved field-by-field by name; add/remove only fields with defaults; dynamically generated schemas). Dataflow: databases (data outlives code; forward compat critical during rolling upgrades; archival dumps → Avro/Parquet), REST/gRPC (servers upgrade first → backward compat on requests, forward compat on responses; API versioning strategies), workflow engines (durable execution = exactly-once via WAL replay; determinism requirement; deploy new version for new invocations), message brokers (async, buffered, fan-out, no service discovery needed; queue vs topic/pub-sub; schema registry for Avro/Protobuf).'}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section">
                <div className="article-content" style={{ maxWidth: '760px', margin: '0 auto', padding: '0 1.5rem' }}>

                    {/* ── 1. The Problem ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        The Compatibility Problem
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            When you change an application — add a new field, rename something, remove an old feature — you don&apos;t instantly update every copy of the data that exists in your database or every message currently travelling over the network. Old data sits there in the old format. And during a <em>rolling upgrade</em> (deploying new code to a few servers at a time rather than all at once), some servers run the new code while others still run the old code. This means data written by the new version must still be readable by the old version, and data written by the old version must still be readable by the new version. Kleppmann calls these two requirements <strong>forward compatibility</strong> and <strong>backward compatibility</strong>.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Applications change continuously. Features are added or modified, requirements shift. These changes require corresponding changes to data formats. The complication: in a large system, code changes cannot happen instantaneously. Rolling upgrades deploy new server versions gradually — a few nodes at a time — while client-side applications are at the mercy of users who may not update for months. During any deployment window, multiple versions of the code are running simultaneously, reading and writing to the same databases and message queues. This requires compatibility in two directions: <strong>backward compatibility</strong> (new code reads data written by old code) and <strong>forward compatibility</strong> (old code reads data written by new code). Backward compatibility is typically straightforward — you wrote the new code, so you can explicitly handle the old format. Forward compatibility is harder: it requires old code to gracefully ignore fields and structures it has never seen before.
                        </p>
                    )}

                    <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, marginBottom: '2rem' }}>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0 0 0.75rem 0', fontSize: '0.95rem' }}>
                            <strong style={{ color: 'var(--text-primary)' }}>The silent data-loss trap (Figure 5-1 in the book):</strong> New code adds a <code>photoURL</code> field to a record and writes it to the database. Old code (still running on other nodes) reads that record, decodes it into a <code>Person</code> model object — which doesn&apos;t have a <code>photoURL</code> field — then updates the record and writes it back. The <code>photoURL</code> value is silently dropped. This is forward compatibility failure in a real system with real data loss.
                        </p>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.95rem' }}>
                            The solution is either to use an encoding format that mechanically preserves unknown fields (Protocol Buffers, Avro), or to ensure your model objects pass unknown fields through without interpretation.
                        </p>
                    </div>

                    {/* ── 2. Encoding Formats ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Encoding Formats: A Taxonomy
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            When data moves from memory to disk or over the network, it must be converted from the in-memory representation (linked lists, hash maps, objects) into a flat sequence of bytes. This conversion is called encoding (or serialisation). The reverse — bytes back to objects — is decoding. Different encoding formats make very different trade-offs: some are human-readable but wasteful, some are compact but require extra tooling, and some handle schema changes gracefully while others silently corrupt data.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            In-memory data structures use pointers and CPU-optimised layouts. On-disk and on-wire formats must be self-contained byte sequences — no pointers. The translation between the two is encoding/serialisation (to bytes) and decoding/deserialisation (to objects). The choice of encoding format determines: byte size, parse speed, schema evolution capability, cross-language interoperability, and human readability. Note: columnar storage formats like Parquet operate directly on compressed column data without a decode step — a special case called zero-copy encoding.
                        </p>
                    )}

                    {/* Format comparison table */}
                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
                            <thead>
                                <tr style={{ borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Format', 'Compactness', 'Schema Evolution', 'Cross-Language', 'Human Readable', 'Best For'].map((h) => (
                                        <th key={h} style={{ textAlign: 'left', padding: '0.7rem 0.9rem', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.85rem' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {encodingFormats.map((row, i) => (
                                    <tr key={row.format} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}08`, borderBottom: `1px solid ${accentColor}20` }}>
                                        <td style={{ padding: '0.7rem 0.9rem', color: accentColor, fontWeight: 600, fontSize: '0.82rem' }}>{row.format}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.compact}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.schemaEvolution}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.crossLanguage}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.humanReadable}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-muted)', lineHeight: 1.5, fontSize: '0.82rem' }}>{row.bestFor}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* ── 3. Protocol Buffers ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Protocol Buffers: Field Tags as the Compatibility Mechanism
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Protocol Buffers (developed at Google, used by gRPC) achieves its compact encoding by replacing field names with numbers. Instead of writing <code>&quot;userName&quot;: &quot;Martin&quot;</code> (9 bytes for the key alone), protobuf writes a single byte that encodes both the field number (1) and the type (string). The string value follows. The entire record takes 33 bytes versus 81 bytes for the equivalent JSON. When old code encounters a field number it doesn&apos;t recognise, it skips it — this is how forward compatibility works mechanically. You can add new fields freely; you can never reuse an old field&apos;s number.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Protocol Buffers encodes each field as a tag byte (field_number &lt;&lt; 3 | wire_type) followed by the value. Field names are absent from the wire format — only tag numbers matter. Strings are length-prefixed UTF-8. Integers use variable-length zigzag encoding (small numbers use fewer bytes). The same record takes 33 bytes in protobuf vs 81 bytes in JSON. Schema evolution rules: you may add new fields (give each a new unique tag number — old readers skip unknown tags using the wire type to determine skip length); you may remove optional fields (never reuse the tag number — reserved tags prevent future reuse accidents); you may rename fields (safe — the wire format never mentions the name). Changing int32 to int64 is safe; narrowing truncates. The <code>repeated</code> modifier encodes lists as repeated occurrences of the same tag — compatible with optional fields, enabling list-to-scalar evolution.
                        </p>
                    )}

                    {/* Code example */}
                    <div className="glass-panel" style={{ marginBottom: '2rem', padding: '0' }}>
                        <div style={{ padding: '0.6rem 1rem', borderBottom: `1px solid ${accentColor}33`, fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                            Schema comparison: Protocol Buffers vs Apache Avro
                        </div>
                        <pre style={{ margin: 0, padding: '1.25rem', fontSize: '0.83rem', lineHeight: 1.7, color: 'var(--text-secondary)', overflowX: 'auto' }}>
                            {avroProtobufCode}
                        </pre>
                    </div>

                    {/* ── 4. Apache Avro ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Apache Avro: Writer and Reader Schemas
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Avro takes a completely different approach to Protocol Buffers. Its binary encoding has no field names and no field numbers at all — just values concatenated together. This makes it the most compact format (32 bytes for the same record), but it means the decoder cannot know what to do without the exact schema. Avro solves this with the concept of a <em>writer&apos;s schema</em> (the schema used when the data was written) and a <em>reader&apos;s schema</em> (the schema the reading code expects). The Avro library reconciles the two: fields in the writer&apos;s schema but not the reader&apos;s are ignored; fields in the reader&apos;s schema but not the writer&apos;s are filled in with their default values. This is how Avro handles schema changes even when writer and reader schemas differ.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Avro&apos;s binary encoding contains only values — no type indicators, no field numbers. Decoding is only possible with the exact writer&apos;s schema, which the Avro library uses to walk the byte stream field by field. Schema evolution is achieved through writer/reader schema resolution: the library compares the two schemas side-by-side, matching fields by name (not position or tag). Fields present in the writer&apos;s schema but absent from the reader&apos;s are ignored. Fields present in the reader&apos;s schema but absent from the writer&apos;s are filled in from the reader&apos;s default value. This means: you may only add or remove fields that have default values (otherwise, backward or forward compatibility breaks). Field renaming is backward compatible via aliases in the reader schema. Null values require explicit union types: <code>union &#123; null, long &#125;</code> — enforcing explicit nullability rather than everything-is-nullable-by-default. How does the reader know the writer&apos;s schema? It depends on context: large Avro files embed the schema once at the top (object container file format); databases include a schema version number per record and maintain a schema registry; streaming connections negotiate the schema on connection setup.
                        </p>
                    )}

                    <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, marginBottom: '2rem' }}>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.95rem' }}>
                            <strong style={{ color: 'var(--text-primary)' }}>Why Avro beats Protobuf for dynamically generated schemas:</strong> Protobuf field tag numbers must be assigned by hand and tracked carefully — if you generate a Protobuf schema from a relational table that has 200 columns, someone must manually assign and maintain 200 tag numbers. When the table gains or loses columns, tags must be carefully updated. Avro fields are matched by name, so you can generate an Avro schema directly from a relational schema (each column becomes a field), export data to Avro object container files, and re-generate the schema each time the table changes — the export process never needs to track tag assignments. This is why Avro is the dominant format for Hadoop, Kafka, and data lake exports.
                        </p>
                    </div>

                    {/* ── 5. Schema Evolution Rules ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Schema Evolution Rules by Format
                    </h2>

                    <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.87rem' }}>
                            <thead>
                                <tr style={{ borderBottom: `2px solid ${accentColor}33` }}>
                                    {['Format', 'Add a field', 'Remove a field', 'Change field type', 'Rename a field'].map((h) => (
                                        <th key={h} style={{ textAlign: 'left', padding: '0.7rem 0.9rem', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.85rem' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {compatibilityRules.map((row, i) => (
                                    <tr key={row.format} style={{ background: i % 2 === 0 ? 'transparent' : `${accentColor}08`, borderBottom: `1px solid ${accentColor}20` }}>
                                        <td style={{ padding: '0.7rem 0.9rem', color: accentColor, fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>{row.format}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.addField}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.removeField}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.changeType}</td>
                                        <td style={{ padding: '0.7rem 0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{row.renameField}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* ── 6. RPC Problems ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        The Fundamental Problems with RPC
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Remote Procedure Call (RPC) is an old idea — make calling a function on another computer look exactly like calling a function locally. It sounds convenient. The problem is that a network call is fundamentally different from a local call in ways that cannot be hidden: it can fail silently, it can time out without telling you if the action ran, it is much slower and far more variable in speed. Kleppmann argues the entire history of enterprise RPC — CORBA, EJB, DCOM, SOAP — failed partly because of this mismatch. REST treats network transfer as its own distinct thing, which is part of why it succeeded where the others didn&apos;t.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            RPC (remote procedure call) attempts <em>location transparency</em>: making a remote service call appear syntactically identical to a local function call. This abstraction is fundamentally flawed. A network call and a local call differ in at least five critical ways that cannot be papered over by a framework. The history of enterprise RPC — CORBA, EJB, DCOM, SOAP, WS-* — is a history of failed attempts to hide this distinction. REST succeeds partly because it treats state transfer over the network as a distinct concept from a local function call, making the network boundary explicit.
                        </p>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                        {rpcProblems.map((item) => (
                            <div key={item.num} className="glass-panel" style={{ padding: '1.25rem 1.5rem' }}>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                    <span style={{ color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', minWidth: '2rem', flexShrink: 0 }}>
                                        {item.num}
                                    </span>
                                    <div>
                                        <div style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.35rem' }}>{item.title}</div>
                                        <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>{item.body}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ── 7. Four Modes of Dataflow ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Four Modes of Dataflow
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Encoding and compatibility aren&apos;t just about file formats — they matter whenever data flows from one process to another. Kleppmann identifies four main ways this happens in real systems, each with its own compatibility challenges.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Compatibility is a relationship between two processes: the one that encodes data and the one that decodes it. The encoding choices and compatibility requirements differ significantly depending on how data flows between those processes. The chapter identifies four principal dataflow modes.
                        </p>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {datafowModes.map((item) => (
                            <div key={item.num} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem', alignItems: 'flex-start' }}>
                                    <span style={{ color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', flexShrink: 0 }}>{item.num}</span>
                                    <div style={{ color: 'var(--text-primary)', fontWeight: 600, lineHeight: 1.4 }}>{item.title}</div>
                                </div>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.94rem', paddingLeft: '2.6rem' }}>{item.body}</p>
                            </div>
                        ))}
                    </div>

                    {/* Durable execution callout */}
                    {audience !== 'Layman' && (
                        <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, marginBottom: '2.5rem' }}>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.95rem' }}>
                                <strong style={{ color: 'var(--text-primary)' }}>Durable execution and encoding:</strong> Temporal and Restate log every RPC call and its result to a WAL-like durable store. On replay after a failure, the framework intercepts RPC calls that already have a logged result and returns the cached value instead of re-executing. This means the serialised form of every RPC argument and result must remain decodable across application versions — making encoding format choice and schema evolution critical for workflow longevity. A workflow that runs for days or weeks may span multiple application deployments.
                            </p>
                        </div>
                    )}

                    {/* ── 8. Message Brokers ── */}
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem', fontSize: '1.6rem' }}>
                        Message Brokers: Decoupling as the Primary Benefit
                    </h2>

                    {audience === 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            A message broker sits between sender and receiver: the sender publishes a message to the broker and forgets about it. The broker holds the message until one or more consumers pick it up. This decoupling means the sender doesn&apos;t need to know who will receive the message, how many receivers there are, or even if any receivers are running right now. The broker can buffer messages during traffic spikes, redeliver if a consumer crashes, and fan out one message to many independent consumers. Popular message brokers include Apache Kafka, RabbitMQ, Amazon Kinesis, and Google Cloud Pub/Sub.
                        </p>
                    )}
                    {audience !== 'Layman' && (
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Message brokers provide four benefits that direct RPC cannot: buffering (absorb producer bursts when consumers are slow), redelivery (automatic retry if a consumer crashes before acknowledging), fan-out (one message delivered to all subscribers of a topic), and service discovery elimination (producers publish to a named topic without knowing consumer addresses). Two distribution patterns: <strong>queue</strong> (one message → one consumer; work distribution) and <strong>topic/pub-sub</strong> (one message → all subscribers; event broadcast). Message encoding is the contract — brokers are encoding-agnostic byte carriers. Pairing Avro or Protobuf with a schema registry (Confluent Schema Registry for Kafka, AsyncAPI specifications) lets you enforce and version that contract across producer and consumer deployments. A critical detail: if a consumer re-publishes messages to another topic after processing, it must preserve unknown fields from the original message — otherwise the forward-compatibility problem from Figure 5-1 reappears in the broker pipeline.
                        </p>
                    )}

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
                            This article covers Chapter 5 of <em>Designing Data-Intensive Applications</em> (2nd ed.) by Martin Kleppmann. The series distils each chapter into audience-aware reading notes across three levels: conceptual overview (Layman), architectural context (Reviewer), and engineering detail (Engineer).
                        </p>
                    </div>

                    {/* ── Prev / Next navigation ── */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', paddingBottom: '4rem' }}>
                        <Link
                            href="/knowledge/ddia-ch4-storage-retrieval"
                            style={{ color: accentColor, textDecoration: 'none', fontSize: '0.95rem', fontWeight: 500 }}
                        >
                            ← Ch.4: Storage and Retrieval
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
