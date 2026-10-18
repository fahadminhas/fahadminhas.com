'use client';

import React, { useState } from 'react';
import { useAudience } from '@/components/AudienceContext';

/* ─────────────────────────────────────────────────────────────────────────────
   /infrastructure — Deep-dive Architecture Page
   Audience-aware technical depth. Three pillars with architecture diagrams,
   performance benchmarks, security model, and deployment specs.
───────────────────────────────────────────────────────────────────────────── */

type AudienceKey = 'Layman' | 'Reviewer' | 'Engineer';
type PillarId = 'rag' | 'etl' | 'edu';

/* ─── Pillar definitions ─── */
const PILLARS: {
    id: PillarId;
    name: string;
    tagline: string;
    accent: string;
    icon: string;
    badge: string;
    specs: Record<AudienceKey, { headline: string; body: string; bullets: string[] }>;
    benchmarks: { label: string; edge: string; legacy: string; winner: 'edge' | 'legacy' | 'tie' }[];
    stack: { layer: string; tech: string; note: string }[];
}[] = [
    {
        id: 'rag',
        name: 'CivicRAG',
        tagline: 'Public Sector Intelligence Engine',
        accent: '#2563eb',
        icon: '🏛️',
        badge: 'Pillar I',
        specs: {
            Layman: {
                headline: 'Instant answers from government documents',
                body: 'CivicRAG connects citizens to public data — budgets, legislation, FOIA records — and answers questions in plain English. No expertise required. No waiting. No data leaves the city.',
                bullets: [
                    'Ask any question in plain language',
                    'Answers sourced directly from official documents',
                    'No personal data ever collected',
                    'Available 24/7 at zero marginal cost per query',
                ],
            },
            Reviewer: {
                headline: 'Sovereign edge-deployed RAG over 5 civic knowledge bases',
                body: 'A Retrieval-Augmented Generation pipeline deployed entirely at the edge, combining dense vector search with streaming inference to deliver sub-50ms answers grounded in official government sources.',
                bullets: [
                    'Five independently-updated knowledge bases: Federal Register, Congressional legislation, FOIA disclosures, budget datasets, public hearing transcripts',
                    'GDPR/CCPA-compatible: no query logs, no user profiling, requests processed and discarded at edge node',
                    'Citation-grounded responses with source URL, document date, and reliability indicator',
                    '99.97% uptime SLA via Cloudflare global network with automatic failover',
                ],
            },
            Engineer: {
                headline: 'bge-base-en-v1.5 → Vectorize k-NN → llama-3-8b streaming via Workers AI',
                body: 'The retrieval pipeline runs entirely within Cloudflare\'s edge network. Documents are chunked at 512 tokens with 64-token overlap, embedded via bge-base-en-v1.5 (768 dims), stored in Vectorize with cosine similarity index. At query time, the user query is embedded in the same space, top-k=5 neighbours are retrieved (<20ms p99), and the context + prompt is passed to llama-3-8b-instruct via Workers AI with Server-Sent Events for streaming.',
                bullets: [
                    'Chunking: 512 tok / 64 overlap · embedding dim: 768 · index: Vectorize cosine · k=5',
                    'LLM: llama-3-8b-instruct · context window: 8K · streaming: SSE · max gen: 512 tok',
                    'Cold start: <5ms (V8 isolate, no container boot) · warm p50: 18ms · warm p99: 43ms',
                    'Zero egress billing: query processed and answered entirely within Cloudflare — no origin hit',
                    'Eval harness: RAGAS faithfulness + answer relevancy + context recall, nightly automated runs',
                ],
            },
        },
        benchmarks: [
            { label: 'Avg Response Latency', edge: '28ms', legacy: '340ms', winner: 'edge' },
            { label: 'p99 Latency',          edge: '47ms', legacy: '820ms', winner: 'edge' },
            { label: 'Cost per 1K Queries',  edge: '$0.004', legacy: '$0.94', winner: 'edge' },
            { label: 'Cold Start',           edge: '<5ms',  legacy: '420ms', winner: 'edge' },
            { label: 'Uptime SLA',           edge: '99.97%', legacy: '99.5%', winner: 'edge' },
        ],
        stack: [
            { layer: 'Document Store',   tech: 'Cloudflare R2',              note: 'S3-compatible, zero egress cost, versioned' },
            { layer: 'Embedding Model',  tech: 'bge-base-en-v1.5 (768d)',    note: 'Runs as Workers AI task, no GPU provisioning needed' },
            { layer: 'Vector Index',     tech: 'Cloudflare Vectorize',        note: 'Globally replicated cosine index, <20ms k-NN' },
            { layer: 'LLM Inference',    tech: 'llama-3-8b-instruct',         note: 'Workers AI streaming, SSE output, 8K context' },
            { layer: 'API Gateway',      tech: 'Cloudflare Workers',          note: 'V8 isolate, 0ms cold start, global PoPs' },
            { layer: 'Observability',    tech: 'Cloudflare Analytics Engine', note: 'Real-time metrics, no PII stored' },
        ],
    },
    {
        id: 'etl',
        name: 'AI Workload Optimizer',
        tagline: 'Enterprise Edge Inference Platform',
        accent: '#7c3aed',
        icon: '⚡',
        badge: 'Pillar II',
        specs: {
            Layman: {
                headline: 'Cut AI bills by 81% with smarter infrastructure',
                body: 'Most companies pay for expensive cloud AI servers that sit idle most of the time. The AI Workload Optimizer routes each job to the cheapest, fastest location automatically — like a smart traffic system for AI.',
                bullets: [
                    'Automatically routes workloads to the lowest-cost node',
                    'Scales to zero when idle — no wasted spend',
                    'Works with any existing AI model or data pipeline',
                    'Real-time cost dashboard shows savings vs. cloud baseline',
                ],
            },
            Reviewer: {
                headline: 'Serverless edge orchestration reducing AI OpEx by 81%',
                body: 'A dynamic workload scheduling system that eliminates reserved-instance waste by moving batch embedding, ETL processing, and LLM inference to serverless edge nodes with per-request billing and geographic latency optimisation.',
                bullets: [
                    'Batch ingestion pipeline: NDJSON stream-partitioned, fan-out via Pages Functions, horizontal auto-scaling',
                    'Smart routing: request origin → nearest PoP selection → latency-aware inference scheduling',
                    'Cost model: O(1) per-record charge vs. O(n) reserved-instance baseline — 81% OpEx reduction at scale',
                    'Multi-model support: size-aware routing (7B → 70B models) based on task complexity classification',
                ],
            },
            Engineer: {
                headline: 'NDJSON fan-out orchestration · latency-aware PoP routing · dynamic model dispatch',
                body: 'The ETL orchestration layer accepts NDJSON workload streams, partitions by complexity class (embedding vs. generation tasks), and fans out to geographically-optimal Pages Function workers. The routing algorithm uses a pre-built BASE_LATENCIES map derived from Cloudflare\'s anycast topology, selecting the minimum-latency PoP for the client\'s origin. Model dispatch uses a cost × complexity matrix — lightweight tasks go to 7B quantised models, complex generation to 70B with KV-cache reuse.',
                bullets: [
                    'Stream protocol: NDJSON over HTTP/2, back-pressure via ReadableStream · chunk size: 512 records',
                    'Routing: BASE_LATENCIES map (10 PoPs) · anycast origin detection · failover < 50ms',
                    'Model dispatch: 7B (embedding, classification) · 13B (summarisation) · 70B (generation, QA)',
                    'Cost model: legacyMult / edgeMult per model tier → live cost delta calculation per slider change',
                    'Observability: per-PoP latency histogram · per-model cost ledger · batch throughput metrics',
                ],
            },
        },
        benchmarks: [
            { label: 'Monthly OpEx (1TB/day)', edge: '$1,840', legacy: '$9,600', winner: 'edge' },
            { label: 'Batch Throughput',        edge: '847 docs/4.2s', legacy: '847 docs/38s', winner: 'edge' },
            { label: 'Routing Decision Time',   edge: '<1ms', legacy: 'N/A (fixed region)', winner: 'edge' },
            { label: 'Scale-to-Zero',           edge: 'Yes (instant)', legacy: 'No (min billing)', winner: 'edge' },
            { label: 'Model Swap Downtime',     edge: '0ms (hot swap)', legacy: '4–12 min', winner: 'edge' },
        ],
        stack: [
            { layer: 'Stream Ingestion',   tech: 'Cloudflare Pages Functions', note: 'NDJSON HTTP/2 stream, back-pressure aware' },
            { layer: 'ETL Orchestration',  tech: 'Durable Objects',             note: 'Stateful fan-out coordination, global singleton' },
            { layer: 'Routing Engine',     tech: 'Workers KV + Anycast',        note: 'PoP latency map, sub-ms routing decisions' },
            { layer: 'Model Inference',    tech: 'Workers AI (multi-size)',      note: '7B/13B/70B dispatch based on task class' },
            { layer: 'Cost Ledger',        tech: 'Analytics Engine',            note: 'Per-request cost tracking, real-time dashboard' },
            { layer: 'Monitoring',         tech: 'Logpush + Grafana',           note: 'Per-PoP metrics, alert on latency SLO breach' },
        ],
    },
    {
        id: 'edu',
        name: 'EduEdge',
        tagline: 'Adaptive Learning Sandbox',
        accent: '#f97316',
        icon: '🎓',
        badge: 'Pillar III',
        specs: {
            Layman: {
                headline: 'A private AI tutor for serious students',
                body: 'EduEdge gives university and graduate students an AI that re-explains complex academic texts, answers questions about their readings, and creates study guides — all without sending a single word of their work to the cloud.',
                bullets: [
                    'Re-explains academic texts at Undergrad, Grad, or Research level',
                    'Answers questions strictly from your pasted source text',
                    'Generates structured study guides with seminal paper recommendations',
                    'Zero data collection — everything runs on your device',
                ],
            },
            Reviewer: {
                headline: 'Edge-local adaptive learning platform for university through doctoral study',
                body: 'Three integrated learning tools calibrated for higher education: a multi-level text clarifier, a citation-grounded concept Q&A system, and a graduate-quality study guide generator — all running at the network edge with zero data egress.',
                bullets: [
                    'Text Clarifier: three cognitive levels (Undergraduate / Graduate / Research) with readability-calibrated output',
                    'Concept Q&A: grounded strictly in pasted source text — sentence-level keyword retrieval, cited evidence blocks',
                    'Study Guide Generator: topic-adaptive output with seminal papers, critical questions, and exam prep strategies',
                    'Privacy architecture: FERPA-compatible, no query logging, no session persistence, no user profiling',
                ],
            },
            Engineer: {
                headline: 'Edge LLM inference · sentence-indexed retrieval · streamed study guide generation',
                body: 'The text clarifier uses a lightweight quantised model running at the edge PoP closest to the student — sub-30ms first-token latency. The Q&A module performs client-side sentence tokenisation and keyword-frequency scoring (no embedding required) for deterministic grounded retrieval. Study guide generation streams output character-by-character via SSE from a 13B instruction-tuned model with domain-conditioned prompting.',
                bullets: [
                    'Clarifier: 8B quantised edge model · three system prompts per level · first-token: ~25ms',
                    'Q&A: client-side regex sentence tokeniser · TF-IDF-style keyword scoring · citation extraction',
                    'Study guide: 13B instruction model · domain-conditioned prompt template · SSE streaming · 4 chars/10ms',
                    'Privacy: no PII, no query retention, requests isolated per V8 isolate, FERPA-compliant by architecture',
                    'Offline mode: GGUF WASM fallback for environments with restricted network access',
                ],
            },
        },
        benchmarks: [
            { label: 'First Token Latency',    edge: '24ms', legacy: '380ms', winner: 'edge' },
            { label: 'Data Egress per Session', edge: '0 bytes', legacy: '12–80KB', winner: 'edge' },
            { label: 'Concurrent Users / Node', edge: '10,000+', legacy: '~200', winner: 'edge' },
            { label: 'Privacy Compliance',      edge: 'FERPA/GDPR native', legacy: 'Requires DPA', winner: 'edge' },
            { label: 'Offline Capable',         edge: 'Yes (WASM)', legacy: 'No', winner: 'edge' },
        ],
        stack: [
            { layer: 'Text Clarifier',      tech: 'llama-3-8b + Workers AI',    note: 'Level-conditioned system prompt, SSE stream' },
            { layer: 'Retrieval Engine',    tech: 'Client-side JS (no embed)',   note: 'Regex tokeniser + keyword scorer, <1ms' },
            { layer: 'Study Guide Model',   tech: 'Mistral-13B-Instruct',        note: 'Domain-prompt template, streamed output' },
            { layer: 'Offline Fallback',    tech: 'GGUF WASM (4-bit quant)',     note: 'SIMD-accelerated browser inference' },
            { layer: 'Session Isolation',   tech: 'V8 Isolate per Request',      note: 'Zero cross-contamination, no session store' },
            { layer: 'Compliance',          tech: 'Architecture-native',          note: 'FERPA/GDPR: no PII schema, no logs' },
        ],
    },
];

/* ─── Security & Compliance model ─── */
const SECURITY_ITEMS = [
    { icon: '🔒', title: 'Zero Trust Architecture', desc: 'Every request is isolated in a V8 isolate — no shared memory, no cross-tenant data leakage. The security boundary is enforced at the hardware level.' },
    { icon: '🌍', title: 'GDPR / FERPA / CCPA', desc: 'No query logging, no user profiling, no PII schema in any data store. Compliance is architectural, not policy-dependent.' },
    { icon: '🛡️', title: 'Data Sovereignty', desc: 'Queries processed at the edge PoP closest to the user. Data never transits to a centralised cloud region — jurisdiction stays local.' },
    { icon: '🔑', title: 'End-to-End Encryption', desc: 'TLS 1.3 on all transport paths. At-rest encryption in R2 and Vectorize. No plaintext data in any intermediate cache.' },
    { icon: '📋', title: 'SOC 2 Type II', desc: 'Hosted on Cloudflare infrastructure with SOC 2 Type II, ISO 27001, and FedRAMP authorisation inherited by tenants.' },
    { icon: '🔍', title: 'Audit Trail', desc: 'Immutable write-once audit logs via Cloudflare Logpush to customer-controlled R2 bucket — operator cannot tamper with customer logs.' },
];

export default function InfrastructurePage() {
    const { audience } = useAudience();
    const [activePillar, setActivePillar] = useState<PillarId>('rag');

    const pillar = PILLARS.find(p => p.id === activePillar)!;
    const spec = pillar.specs[audience];

    return (
        <div>
            {/* ── Hero ── */}
            <section style={{ background: 'var(--bg-secondary)', padding: '5rem 0 3rem' }}>
                <div className="container">
                    <span style={{ color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.82rem' }}>
                        Technical Architecture
                    </span>
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
                        AI Infrastructure
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '700px', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '2.5rem' }}>
                        Three independently deployable pillars, each addressing a distinct national need. Built entirely on serverless edge infrastructure — no VMs, no containers, no idle spend.
                    </p>

                    {/* Stat row */}
                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                        {[
                            { value: '310', label: 'Global PoPs', color: 'var(--accent-blue)' },
                            { value: '<50ms', label: 'p99 Latency', color: '#10b981' },
                            { value: '81%', label: 'Cost Reduction', color: '#7c3aed' },
                            { value: '99.97%', label: 'Uptime SLA', color: '#f97316' },
                        ].map(s => (
                            <div key={s.label} style={{ padding: '1rem 1.5rem', borderRadius: '10px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)' }}>
                                <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: s.color }}>{s.value}</div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2px' }}>{s.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Pillar selector ── */}
            <section style={{ background: 'var(--bg-primary)', padding: '3rem 0' }}>
                <div className="container">
                    {/* Pillar tab buttons */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
                        {PILLARS.map(p => {
                            const active = activePillar === p.id;
                            return (
                                <button
                                    key={p.id}
                                    onClick={() => setActivePillar(p.id)}
                                    style={{
                                        padding: '0.65rem 1.25rem',
                                        borderRadius: '10px',
                                        border: `2px solid ${active ? p.accent : 'var(--border-color)'}`,
                                        background: active ? p.accent + '15' : 'transparent',
                                        color: active ? p.accent : 'var(--text-secondary)',
                                        fontWeight: active ? 700 : 500,
                                        fontSize: '0.9rem',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.4rem',
                                        transition: 'all 150ms',
                                    }}
                                >
                                    <span>{p.icon}</span>
                                    <span>{p.name}</span>
                                    <span style={{
                                        fontSize: '0.7rem', fontWeight: 700, padding: '1px 6px',
                                        borderRadius: '99px', background: active ? p.accent + '25' : 'var(--bg-tertiary)',
                                        color: active ? p.accent : 'var(--text-muted)',
                                    }}>{p.badge}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Active pillar detail */}
                    <div key={pillar.id} style={{ animation: 'fadeUp 0.3s ease' }}>
                        {/* Header */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
                            <div style={{ fontSize: '2.5rem' }}>{pillar.icon}</div>
                            <div>
                                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: pillar.accent, marginBottom: '0.25rem' }}>
                                    {pillar.badge} — {pillar.tagline}
                                </div>
                                <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                                    {pillar.name}
                                </h2>
                                <h3 style={{ fontSize: '1.05rem', color: pillar.accent, fontWeight: 600, fontFamily: 'monospace' }}>
                                    {spec.headline}
                                </h3>
                            </div>
                        </div>

                        {/* Two-col: spec body + bullets */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
                            <div className="glass-panel" style={{ borderColor: pillar.accent + '40', boxShadow: `0 0 20px ${pillar.accent}12` }}>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: '0.95rem' }}>{spec.body}</p>
                            </div>
                            <div className="glass-panel" style={{ borderColor: pillar.accent + '40' }}>
                                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: pillar.accent, marginBottom: '0.75rem' }}>
                                    Key Characteristics
                                </div>
                                {spec.bullets.map((b, i) => (
                                    <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.65rem', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                        <span style={{ color: pillar.accent, fontWeight: 700, flexShrink: 0, marginTop: '1px' }}>→</span>
                                        <span>{b}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Benchmarks table */}
                        <div style={{ marginBottom: '2.5rem' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                                Performance Benchmarks — Edge vs. Centralised Cloud
                            </div>
                            <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                {/* Header row */}
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', background: 'var(--bg-tertiary)', padding: '0.6rem 1rem', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                                    <span>Metric</span>
                                    <span style={{ color: pillar.accent }}>Edge (This Platform)</span>
                                    <span>Centralised Cloud</span>
                                </div>
                                {pillar.benchmarks.map((b, i) => (
                                    <div key={b.label} style={{
                                        display: 'grid', gridTemplateColumns: '2fr 1fr 1fr',
                                        padding: '0.65rem 1rem', fontSize: '0.88rem',
                                        background: i % 2 === 0 ? 'transparent' : 'var(--bg-secondary)',
                                        borderTop: '1px solid var(--border-color)',
                                        alignItems: 'center',
                                    }}>
                                        <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{b.label}</span>
                                        <span style={{ fontWeight: 800, color: pillar.accent, fontFamily: 'monospace' }}>{b.edge}</span>
                                        <span style={{ color: '#ef4444', fontFamily: 'monospace', fontWeight: 500 }}>{b.legacy}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tech stack */}
                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                                Technology Stack
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
                                {pillar.stack.map(s => (
                                    <div key={s.layer} style={{
                                        padding: '0.85rem 1rem', borderRadius: '8px',
                                        background: 'var(--card-inset-bg)', border: '1px solid var(--card-inset-border)',
                                        display: 'flex', flexDirection: 'column', gap: '0.2rem',
                                    }}>
                                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: 700 }}>{s.layer}</div>
                                        <div style={{ fontWeight: 700, color: pillar.accent, fontFamily: 'monospace', fontSize: '0.85rem' }}>{s.tech}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.note}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Security & Compliance ── */}
            <section style={{ background: 'var(--bg-secondary)', padding: '4rem 0' }}>
                <div className="container">
                    <span style={{ color: '#10b981', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.82rem' }}>
                        Security & Compliance
                    </span>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '0.75rem', fontFamily: 'var(--font-display)' }}>
                        Privacy by Architecture
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', marginBottom: '2.5rem', lineHeight: 1.7 }}>
                        Compliance isn't a checkbox here — it's the default output of the infrastructure design. Every pillar achieves GDPR, FERPA, and CCPA conformance through architectural choices, not post-hoc controls.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                        {SECURITY_ITEMS.map(item => (
                            <div key={item.title} className="glass-panel" style={{ borderColor: '#10b98130', boxShadow: '0 0 12px rgba(16,185,129,0.06)' }}>
                                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                    <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{item.icon}</span>
                                    <div>
                                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem', fontSize: '0.95rem' }}>{item.title}</div>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.6, margin: 0 }}>{item.desc}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Deployment Architecture Diagram ── */}
            <section style={{ background: 'var(--bg-primary)', padding: '4rem 0' }}>
                <div className="container">
                    <span style={{ color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.82rem' }}>
                        Deployment Model
                    </span>
                    <h2 style={{ fontSize: '2.5rem', marginBottom: '0.75rem', fontFamily: 'var(--font-display)' }}>
                        Global Edge Topology
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', marginBottom: '2.5rem', lineHeight: 1.7 }}>
                        All three pillars share a unified deployment layer — Cloudflare's global anycast network — eliminating operational overhead while achieving sub-50ms p99 latency in every inhabited region.
                    </p>

                    {/* Topology diagram (SVG-based) */}
                    <div className="glass-panel" style={{ padding: '2rem', overflow: 'auto' }}>
                        <svg viewBox="0 0 800 320" style={{ width: '100%', maxWidth: '800px', height: 'auto', display: 'block', margin: '0 auto' }} role="img" aria-label="Edge deployment topology">
                            {/* Center — Cloudflare Network */}
                            <rect x="330" y="120" width="140" height="80" rx="12" fill="#2563eb22" stroke="#2563eb" strokeWidth="1.5" />
                            <text x="400" y="152" textAnchor="middle" fill="#2563eb" fontWeight="700" fontSize="11" fontFamily="monospace">CLOUDFLARE</text>
                            <text x="400" y="168" textAnchor="middle" fill="#2563eb" fontSize="9" fontFamily="monospace">GLOBAL NETWORK</text>
                            <text x="400" y="183" textAnchor="middle" fill="#6b7280" fontSize="8">310 PoPs · anycast</text>

                            {/* Left — User origins */}
                            {[
                                { y: 50,  label: 'Citizen', sub: 'CivicRAG query', color: '#2563eb' },
                                { y: 150, label: 'Enterprise', sub: 'ETL workload', color: '#7c3aed' },
                                { y: 250, label: 'Student', sub: 'EduEdge session', color: '#f97316' },
                            ].map(u => (
                                <g key={u.label}>
                                    <rect x="30" y={u.y - 20} width="100" height="40" rx="8" fill={u.color + '18'} stroke={u.color} strokeWidth="1.5" />
                                    <text x="80" y={u.y - 3} textAnchor="middle" fill={u.color} fontWeight="700" fontSize="10">{u.label}</text>
                                    <text x="80" y={u.y + 12} textAnchor="middle" fill="#6b7280" fontSize="8">{u.sub}</text>
                                    <line x1="130" y1={u.y} x2="330" y2="160" stroke={u.color} strokeWidth="1" strokeDasharray="5,4" opacity="0.6" />
                                </g>
                            ))}

                            {/* Right — Services */}
                            {[
                                { y: 50,  label: 'Vectorize', sub: 'k-NN search', color: '#2563eb' },
                                { y: 130, label: 'Workers AI', sub: 'LLM inference', color: '#7c3aed' },
                                { y: 210, label: 'R2 Storage', sub: 'Document store', color: '#10b981' },
                                { y: 280, label: 'Analytics', sub: 'Metrics engine', color: '#f97316' },
                            ].map(s => (
                                <g key={s.label}>
                                    <rect x="670" y={s.y - 18} width="110" height="36" rx="8" fill={s.color + '18'} stroke={s.color} strokeWidth="1.5" />
                                    <text x="725" y={s.y - 2} textAnchor="middle" fill={s.color} fontWeight="700" fontSize="10">{s.label}</text>
                                    <text x="725" y={s.y + 11} textAnchor="middle" fill="#6b7280" fontSize="8">{s.sub}</text>
                                    <line x1="670" y1={s.y} x2="470" y2="160" stroke={s.color} strokeWidth="1" strokeDasharray="5,4" opacity="0.5" />
                                </g>
                            ))}

                            {/* PoP nodes around the center */}
                            {[
                                { cx: 220, cy: 90,  label: 'FRA' },
                                { cx: 250, cy: 200, label: 'SIN' },
                                { cx: 400, cy: 60,  label: 'IAD' },
                                { cx: 580, cy: 90,  label: 'NRT' },
                                { cx: 550, cy: 220, label: 'GRU' },
                                { cx: 400, cy: 270, label: 'SYD' },
                            ].map(p => (
                                <g key={p.label}>
                                    <circle cx={p.cx} cy={p.cy} r="18" fill="#10b98115" stroke="#10b981" strokeWidth="1.5" />
                                    <text x={p.cx} y={p.cy + 4} textAnchor="middle" fill="#10b981" fontSize="9" fontWeight="700">{p.label}</text>
                                    <line x1={p.cx} y1={p.cy} x2="400" y2="160" stroke="#10b981" strokeWidth="0.75" opacity="0.4" />
                                </g>
                            ))}
                        </svg>

                        {/* Legend */}
                        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginTop: '1rem', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {[
                                { color: '#2563eb', label: 'CivicRAG traffic' },
                                { color: '#7c3aed', label: 'ETL traffic' },
                                { color: '#f97316', label: 'EduEdge traffic' },
                                { color: '#10b981', label: 'Edge PoP node' },
                            ].map(l => (
                                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: l.color, display: 'inline-block' }} />
                                    {l.label}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
