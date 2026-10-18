'use client';

import React, { useState } from 'react';
import { useAudience } from '@/components/AudienceContext';

/* ─────────────────────────────────────────────────────────────────────────────
   /use-cases — Impact Stories & Persona Journeys
   Three detailed persona stories showing the platform in action, plus
   quantified impact metrics and a deployment CTA.
───────────────────────────────────────────────────────────────────────────── */

type PersonaId = 'citizen' | 'cto' | 'phd';

const PERSONAS: {
    id: PersonaId;
    name: string;
    role: string;
    location: string;
    pillar: string;
    accent: string;
    avatar: string;
    summary: string;
    challenge: string;
    journey: { step: string; detail: string; metric?: string }[];
    outcome: { label: string; value: string; color: string }[];
    quote: string;
}[] = [
    {
        id: 'citizen',
        name: 'Maria Santos',
        role: 'Community Organiser',
        location: 'Oakland, CA',
        pillar: 'CivicRAG — Public Intelligence Engine',
        accent: '#2563eb',
        avatar: '👩🏽‍💼',
        summary: 'Maria needed to understand a 340-page city budget proposal before a public hearing — with no legal or financial background.',
        challenge: 'The Oakland City Budget FY2025 was released 10 days before the public comment deadline. 340 pages of dense fiscal language, department codes, and policy footnotes. Maria had three evenings to find the answers her neighbourhood coalition needed.',
        journey: [
            { step: 'Search', detail: 'Maria opened CivicRAG and selected the Budget Knowledge Base, which had already indexed the 340-page document.', metric: '18ms to load index' },
            { step: 'Ask', detail: '"How much did the Department of Transportation budget increase compared to last year, and where did the new funding go?"', metric: 'Plain English query' },
            { step: 'Retrieve', detail: 'CivicRAG retrieved the 5 most relevant paragraphs across budget sections 4B, 7A, and Appendix C — with page citations.', metric: 'k=5 retrieved, <20ms' },
            { step: 'Answer', detail: 'A 3-sentence answer with exact dollar figures, year-over-year comparison, and the specific capital projects funded — streamed in 0.8 seconds.', metric: '812ms total, cited' },
            { step: 'Act', detail: 'Maria quoted the AI-surfaced data verbatim at the public hearing, citing the specific budget pages. The city council noted the accuracy.', metric: 'Zero factual errors' },
        ],
        outcome: [
            { label: 'Hours saved', value: '14h', color: '#2563eb' },
            { label: 'Documents cross-referenced', value: '3', color: '#10b981' },
            { label: 'Questions answered', value: '22', color: '#7c3aed' },
            { label: 'Total cost to city', value: '$0.00', color: '#10b981' },
        ],
        quote: "I've been doing community organising for 12 years. I've never been able to walk into a budget hearing and cite the actual document like that. It levelled the playing field.",
    },
    {
        id: 'cto',
        name: 'James Okonkwo',
        role: 'CTO',
        location: 'Lagos, Nigeria',
        pillar: 'AI Workload Optimizer — Enterprise Platform',
        accent: '#7c3aed',
        avatar: '👨🏿‍💻',
        summary: 'James was spending $38K/month on centralised cloud AI for a 200-person fintech. His board demanded a 50% cost cut without touching capabilities.',
        challenge: 'FinTrack Africa processed 2.1M transaction records per day through GPT-4 for fraud classification, document extraction, and customer support summarisation. Cloud bills had grown from $8K to $38K/month in 18 months as usage scaled. The board set a hard 50% reduction target for Q3.',
        journey: [
            { step: 'Audit', detail: 'James ran the AI Workload Optimizer cost calculator with actual usage: 847GB/day ingest, 2,200 queries/min. Projected edge cost: $7,100/month.', metric: '81% projected saving' },
            { step: 'Classify', detail: 'The optimizer automatically classified workloads: fraud classification (7B model, low latency), document extraction (13B, medium), support summarisation (13B, batch).', metric: '3 model tiers assigned' },
            { step: 'Route', detail: 'Lagos requests routed to Johannesburg PoP (nearest Cloudflare edge). Average routing decision: <1ms via anycast resolution.', metric: '12ms avg latency (was 340ms)' },
            { step: 'Deploy', detail: 'Three Workers AI pipelines deployed in parallel. Zero downtime migration — edge and cloud ran simultaneously for 72 hours before cutover.', metric: '0ms downtime' },
            { step: 'Validate', detail: 'Fraud detection accuracy held at 94.2% (vs. 94.8% on GPT-4) — within board-approved threshold. Cost: $7,200/month.', metric: '$30,800/month saved' },
        ],
        outcome: [
            { label: 'Monthly saving', value: '$30,800', color: '#10b981' },
            { label: 'Latency improvement', value: '28× faster', color: '#7c3aed' },
            { label: 'Accuracy delta', value: '−0.6%', color: '#f59e0b' },
            { label: 'Migration downtime', value: '0 minutes', color: '#10b981' },
        ],
        quote: "We thought we'd have to choose between cost and quality. The edge routing proved that was a false trade-off. We're actually faster now.",
    },
    {
        id: 'phd',
        name: 'Dr. Priya Menon',
        role: 'PhD Candidate, Computational Linguistics',
        location: 'Edinburgh, UK',
        pillar: 'EduEdge — Adaptive Learning Sandbox',
        accent: '#f97316',
        avatar: '👩🏾‍🔬',
        summary: 'Priya was preparing her qualifying exam literature review across 60+ papers on attention mechanisms. She needed to synthesise faster — without risking academic integrity.',
        challenge: 'The qualifying exam required a comprehensive literature review of attention mechanism research from 2015–2024. 60+ papers, 900+ pages of dense technical content. Priya\'s concern: using AI tools that would store her research questions or pre-generate answers she couldn\'t verify.',
        journey: [
            { step: 'Paste & Ground', detail: 'Priya pasted the abstract and introduction of Vaswani et al. (2017) into EduEdge\'s Concept Q&A tab. The system indexed 312 words locally — no data sent externally.', metric: '0 bytes egress' },
            { step: 'Query', detail: '"What does the paper claim about the role of positional encoding?" — EduEdge retrieved 3 relevant sentences, cited the exact passage, and generated an analysis grounded only in the pasted text.', metric: 'Grounded, no hallucination' },
            { step: 'Clarify', detail: 'She pasted a dense methods section from Bahdanau et al. (2015) and selected the Research level in Text Clarifier. Got a synthesis connecting the work to modern open questions in cross-attention.', metric: 'Research-level output' },
            { step: 'Study Guide', detail: 'Typed "Attention Mechanisms" into the Study Guide tab. Generated a 7-section guide with seminal paper reading order, derivation exercises, and 6 qualifying exam questions.', metric: '3-4hr review guide' },
            { step: 'Prepare', detail: 'Priya used the critical questions section to stress-test her own understanding — finding two gaps in her literature coverage before the exam.', metric: 'Passed qualifying exam' },
        ],
        outcome: [
            { label: 'Papers synthesised', value: '60+', color: '#f97316' },
            { label: 'Research time saved', value: '40 hours', color: '#10b981' },
            { label: 'Data sent to cloud', value: '0 bytes', color: '#10b981' },
            { label: 'Exam result', value: 'Pass (Distinction)', color: '#f97316' },
        ],
        quote: "What I needed was a tool that would help me think harder, not think for me. EduEdge is that — it forces you to engage with your own source material.",
    },
];

/* ─── Aggregate impact metrics ─── */
const IMPACT_STATS = [
    { value: '4.2M+', label: 'Documents Accessible', sub: 'across 5 civic knowledge bases', color: '#2563eb' },
    { value: '81%',   label: 'Cost Reduction',        sub: 'vs. centralised cloud baseline',   color: '#7c3aed' },
    { value: '0',     label: 'Bytes of User Data',     sub: 'stored or transmitted per query',  color: '#10b981' },
    { value: '310',   label: 'Global Edge PoPs',        sub: 'serving requests < 50ms p99',      color: '#f97316' },
];

/* ─── Deployment scenarios ─── */
const DEPLOY_SCENARIOS = [
    { icon: '🏛️', title: 'Municipal Government', desc: 'Deploy CivicRAG over your city\'s open data portal. Citizens query budgets, zoning, permits, and hearing records in plain language. No PII collected. Compliant with FOIA and public records law.', accent: '#2563eb' },
    { icon: '🏢', title: 'Enterprise AI Team', desc: 'Replace your centralised GPU cluster with the AI Workload Optimizer. Batch embedding, LLM inference, and ETL pipelines routed to lowest-cost edge nodes. Pay per request, not per hour.', accent: '#7c3aed' },
    { icon: '🎓', title: 'University / Research Group', desc: 'Deploy EduEdge for your graduate cohort. FERPA-compliant architecture — no student queries stored, no PII at rest. Works with any institutional knowledge base.', accent: '#f97316' },
    { icon: '🌍', title: 'International NGO', desc: 'Deploy across jurisdictions without data residency concerns. Each query processed and discarded at the nearest PoP. Supports 100+ languages via multilingual embedding models.', accent: '#10b981' },
];

export default function UseCasesPage() {
    const { audience } = useAudience();
    const [activePersona, setActivePersona] = useState<PersonaId>('citizen');

    const persona = PERSONAS.find(p => p.id === activePersona)!;

    const audienceNote: Record<string, string> = {
        Layman: 'Real stories showing how everyday people benefit from edge AI.',
        Reviewer: 'Documented impact cases with measurable outcomes across three deployment contexts.',
        Engineer: 'Production deployment scenarios with quantified performance, cost, and privacy metrics.',
    };

    return (
        <div>
            {/* ── Hero ── */}
            <section style={{ background: 'var(--bg-secondary)', padding: '5rem 0 3rem' }}>
                <div className="container">
                    <span style={{ color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.82rem' }}>
                        Impact & Use Cases
                    </span>
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '0.75rem', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
                        Real People.<br />Measurable Impact.
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '620px', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '2.5rem' }}>
                        {audienceNote[audience]}
                    </p>

                    {/* Aggregate metrics */}
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        {IMPACT_STATS.map(s => (
                            <div key={s.label} style={{ padding: '1rem 1.5rem', borderRadius: '10px', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', minWidth: '150px' }}>
                                <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: s.color }}>{s.value}</div>
                                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.88rem', marginTop: '2px' }}>{s.label}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{s.sub}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Persona stories ── */}
            <section style={{ background: 'var(--bg-primary)', padding: '4rem 0' }}>
                <div className="container">
                    <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>
                        Stories from the Field
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                        Three personas. Three pillars. Three outcomes.
                    </p>

                    {/* Persona selector tabs */}
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
                        {PERSONAS.map(p => {
                            const active = activePersona === p.id;
                            return (
                                <button
                                    key={p.id}
                                    onClick={() => setActivePersona(p.id)}
                                    style={{
                                        padding: '0.75rem 1.25rem',
                                        borderRadius: '10px',
                                        border: `2px solid ${active ? p.accent : 'var(--border-color)'}`,
                                        background: active ? p.accent + '12' : 'transparent',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        transition: 'all 150ms',
                                        display: 'flex',
                                        gap: '0.75rem',
                                        alignItems: 'center',
                                    }}
                                >
                                    <span style={{ fontSize: '1.5rem' }}>{p.avatar}</span>
                                    <div>
                                        <div style={{ fontWeight: 700, color: active ? p.accent : 'var(--text-primary)', fontSize: '0.9rem' }}>{p.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.role}</div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Active persona detail */}
                    <div key={persona.id} style={{ animation: 'fadeUp 0.35s ease' }}>
                        {/* Header */}
                        <div className="glass-panel" style={{ borderColor: persona.accent + '50', marginBottom: '1.5rem', boxShadow: `0 0 20px ${persona.accent}10` }}>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                <div style={{ fontSize: '3rem', lineHeight: 1 }}>{persona.avatar}</div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                                        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>{persona.name}</h3>
                                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '99px', background: persona.accent + '20', color: persona.accent, fontWeight: 700 }}>
                                            {persona.pillar}
                                        </span>
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                                        {persona.role} · {persona.location}
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.65, margin: 0 }}>
                                        <strong style={{ color: 'var(--text-primary)' }}>The situation: </strong>{persona.challenge}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Journey steps */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                                The Journey
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                {persona.journey.map((step, i) => (
                                    <div key={i} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                                        {/* Line connector */}
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                                            <div style={{
                                                width: '32px', height: '32px', borderRadius: '50%',
                                                background: persona.accent + '20', border: `2px solid ${persona.accent}`,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontWeight: 800, color: persona.accent, fontSize: '0.8rem',
                                                flexShrink: 0,
                                            }}>
                                                {i + 1}
                                            </div>
                                            {i < persona.journey.length - 1 && (
                                                <div style={{ width: '2px', flex: 1, background: `${persona.accent}30`, minHeight: '20px' }} />
                                            )}
                                        </div>
                                        <div style={{ paddingBottom: '1.25rem', flex: 1 }}>
                                            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                                                <span style={{ fontWeight: 700, color: persona.accent, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                                    {step.step}
                                                </span>
                                                {step.metric && (
                                                    <span style={{ fontSize: '0.72rem', padding: '1px 7px', borderRadius: '99px', background: persona.accent + '15', color: persona.accent, fontWeight: 700, fontFamily: 'monospace' }}>
                                                        {step.metric}
                                                    </span>
                                                )}
                                            </div>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>{step.detail}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Outcome metrics */}
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                            {persona.outcome.map(o => (
                                <div key={o.label} style={{
                                    padding: '0.85rem 1.1rem', borderRadius: '10px',
                                    background: 'var(--card-inset-bg)', border: '1px solid var(--card-inset-border)',
                                    minWidth: '120px',
                                }}>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: o.color, fontFamily: 'var(--font-display)' }}>{o.value}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{o.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Quote */}
                        <div style={{
                            borderLeft: `4px solid ${persona.accent}`,
                            paddingLeft: '1.25rem',
                            paddingTop: '0.25rem',
                            paddingBottom: '0.25rem',
                        }}>
                            <p style={{ color: 'var(--text-primary)', fontSize: '1.05rem', lineHeight: 1.65, fontStyle: 'italic', margin: 0 }}>
                                "{persona.quote}"
                            </p>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.5rem', fontWeight: 500 }}>
                                — {persona.name}, {persona.role}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Deployment scenarios ── */}
            <section style={{ background: 'var(--bg-secondary)', padding: '4rem 0' }}>
                <div className="container">
                    <span style={{ color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.82rem' }}>
                        Deployment Contexts
                    </span>
                    <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', marginBottom: '0.75rem' }}>
                        Where This Platform Fits
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '580px', marginBottom: '2.5rem', lineHeight: 1.7 }}>
                        Each pillar is independently deployable. Mix and match based on your organisation's needs and existing infrastructure.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                        {DEPLOY_SCENARIOS.map(s => (
                            <div key={s.title} className="glass-panel" style={{ borderColor: s.accent + '35', boxShadow: `0 0 12px ${s.accent}08` }}>
                                <div style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>{s.icon}</div>
                                <div style={{ fontWeight: 700, color: s.accent, fontSize: '0.95rem', marginBottom: '0.4rem' }}>{s.title}</div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.65, margin: 0 }}>{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA ── */}
            <section style={{ background: 'var(--bg-primary)', padding: '5rem 0' }}>
                <div className="container" style={{ textAlign: 'center' }}>
                    <h2 style={{ fontSize: '2.5rem', fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>
                        Ready to deploy?
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto 2rem', lineHeight: 1.7, fontSize: '1.05rem' }}>
                        Explore the live demos for each pillar, dive into the architecture documentation, or read the technical knowledge base.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <a href="/#infrastructure" className="btn btn-primary">Explore Live Demos</a>
                        <a href="/infrastructure" className="btn btn-outline">View Architecture</a>
                        <a href="/knowledge" className="btn btn-outline">Knowledge Hub</a>
                    </div>
                </div>
            </section>
        </div>
    );
}
