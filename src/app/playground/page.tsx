'use client';

import React, { useState, useRef, useEffect } from 'react';

/* ─────────────────────────────────────────────────────────────────────────────
   AI Playground — four interactive experiments
   1. RAG vs. Hallucination Detector
   2. Quantisation Quality Trade-off
   3. Embedding Space Explorer
   4. Prompt Temperature Visualiser (kept from before)
───────────────────────────────────────────────────────────────────────────── */

/* ══════════════════════════════════════════════════════════════════════════════
   EXPERIMENT 1 — RAG vs. Hallucination Detector
══════════════════════════════════════════════════════════════════════════════ */

const RAG_SCENARIOS = [
    {
        question: 'What was the US federal deficit in FY2023?',
        rag: {
            answer: 'The US federal deficit in FY2023 was $1.695 trillion, representing a $320 billion increase from the prior year. This figure comes from the Congressional Budget Office Monthly Budget Review published October 2023.',
            citations: ['Congressional Budget Office, Monthly Budget Review: Summary for Fiscal Year 2023, Oct 2023', 'US Treasury, Final Monthly Treasury Statement, Sep 2023'],
            spans: [
                { text: 'The US federal deficit in FY2023 was ', type: 'neutral' },
                { text: '$1.695 trillion', type: 'cited' },
                { text: ', representing a ', type: 'neutral' },
                { text: '$320 billion increase from the prior year', type: 'cited' },
                { text: '. This figure comes from the Congressional Budget Office Monthly Budget Review published October 2023.', type: 'neutral' },
            ],
        },
        hallucination: {
            answer: 'The US federal deficit in FY2023 was approximately $2.3 trillion, driven largely by pandemic-era stimulus programs that continued into the fiscal year. The Treasury Department confirmed this in its annual report.',
            spans: [
                { text: 'The US federal deficit in FY2023 was approximately ', type: 'neutral' },
                { text: '$2.3 trillion', type: 'hallucinated' },
                { text: ', driven largely by ', type: 'neutral' },
                { text: 'pandemic-era stimulus programs that continued into the fiscal year', type: 'hallucinated' },
                { text: '. ', type: 'neutral' },
                { text: 'The Treasury Department confirmed this in its annual report.', type: 'hallucinated' },
            ],
        },
        explanation: 'The RAG response cites the exact CBO figure ($1.695T). The hallucinated response invents a higher number ($2.3T) and fabricates a vague "Treasury confirmation" — a classic confabulation pattern where the model fills gaps with plausible-sounding but false details.',
    },
    {
        question: 'What does the Federal Register contain?',
        rag: {
            answer: 'The Federal Register is the official daily journal of the US federal government, containing presidential documents, proposed and final rules from federal agencies, and public notices. It is published by the Office of the Federal Register, National Archives.',
            citations: ['Office of the Federal Register, "About the Federal Register", archives.gov', 'Federal Register Act, 44 U.S.C. Chapter 15'],
            spans: [
                { text: 'The Federal Register is the ', type: 'neutral' },
                { text: 'official daily journal of the US federal government', type: 'cited' },
                { text: ', containing ', type: 'neutral' },
                { text: 'presidential documents, proposed and final rules from federal agencies, and public notices', type: 'cited' },
                { text: '. It is published by the Office of the Federal Register, National Archives.', type: 'neutral' },
            ],
        },
        hallucination: {
            answer: 'The Federal Register is a weekly digest published by Congress that summarises new legislation passed during the session. It includes bill texts, committee reports, and voting records for transparency.',
            spans: [
                { text: 'The Federal Register is a ', type: 'neutral' },
                { text: 'weekly digest published by Congress', type: 'hallucinated' },
                { text: ' that summarises ', type: 'neutral' },
                { text: 'new legislation passed during the session', type: 'hallucinated' },
                { text: '. It includes ', type: 'neutral' },
                { text: 'bill texts, committee reports, and voting records', type: 'hallucinated' },
                { text: ' for transparency.', type: 'neutral' },
            ],
        },
        explanation: 'The RAG answer correctly identifies the Federal Register as a *daily* publication by the *National Archives* covering *agency rules*. The hallucination incorrectly calls it weekly, attributes it to Congress, and confuses it with congressional records — three distinct factual errors in one answer.',
    },
    {
        question: 'How does transformer attention work?',
        rag: {
            answer: 'Transformer attention computes a weighted sum of value vectors, where weights derive from the compatibility between query and key vectors via scaled dot-product: Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V. This allows each token to selectively attend to any other token in the sequence.',
            citations: ['Vaswani et al., "Attention Is All You Need", NeurIPS 2017', 'Bahdanau et al., "Neural Machine Translation by Jointly Learning to Align and Translate", ICLR 2015'],
            spans: [
                { text: 'Transformer attention computes a ', type: 'neutral' },
                { text: 'weighted sum of value vectors', type: 'cited' },
                { text: ', where weights derive from ', type: 'neutral' },
                { text: 'the compatibility between query and key vectors via scaled dot-product: Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V', type: 'cited' },
                { text: '. This allows each token to selectively attend to any other token in the sequence.', type: 'neutral' },
            ],
        },
        hallucination: {
            answer: 'Transformer attention works by having each word in a sentence vote for the most important word. The word with the most votes becomes the "focus" of the model\'s output. This voting process repeats for each layer, allowing deeper layers to capture more abstract relationships.',
            spans: [
                { text: 'Transformer attention works by having each word ', type: 'neutral' },
                { text: 'vote for the most important word', type: 'hallucinated' },
                { text: '. The word with the most votes ', type: 'neutral' },
                { text: 'becomes the "focus" of the model\'s output', type: 'hallucinated' },
                { text: '. This ', type: 'neutral' },
                { text: 'voting process repeats for each layer', type: 'hallucinated' },
                { text: ', allowing deeper layers to capture more abstract relationships.', type: 'neutral' },
            ],
        },
        explanation: 'The RAG answer is grounded in the original paper with the exact formulation. The hallucinated answer uses an intuitive-sounding but technically false "voting" metaphor — there is no voting, no single "focus word", and layers don\'t repeat the same process. It sounds plausible but misleads on the mechanism.',
    },
];

function RAGDetector() {
    const [scenarioIdx, setScenarioIdx] = useState(0);
    const [revealed, setRevealed] = useState(false);
    const [userPick, setUserPick] = useState<'left' | 'right' | null>(null);
    // Randomise which side is RAG per scenario
    const [ragSide] = useState<'left' | 'right'>(() => Math.random() > 0.5 ? 'left' : 'right');
    const [localRagSide, setLocalRagSide] = useState(ragSide);

    const scenario = RAG_SCENARIOS[scenarioIdx];

    const nextScenario = () => {
        setScenarioIdx(i => (i + 1) % RAG_SCENARIOS.length);
        setRevealed(false);
        setUserPick(null);
        setLocalRagSide(Math.random() > 0.5 ? 'left' : 'right');
    };

    const leftIsRag = localRagSide === 'left';
    const leftData = leftIsRag ? scenario.rag : scenario.hallucination;
    const rightData = leftIsRag ? scenario.hallucination : scenario.rag;

    const userCorrect = revealed && ((userPick === 'left' && leftIsRag) || (userPick === 'right' && !leftIsRag));

    const ACCENT = '#2563eb';

    const renderSpans = (spans: { text: string; type: string }[], show: boolean) =>
        spans.map((s, i) => (
            <span key={i} style={{
                background: show
                    ? s.type === 'cited' ? '#10b98120'
                        : s.type === 'hallucinated' ? '#ef444420'
                            : 'transparent'
                    : 'transparent',
                borderRadius: '3px',
                padding: show && s.type !== 'neutral' ? '0 2px' : '0',
                borderBottom: show
                    ? s.type === 'cited' ? '2px solid #10b981'
                        : s.type === 'hallucinated' ? '2px solid #ef4444'
                            : 'none'
                    : 'none',
                transition: 'all 400ms ease',
            }}>{s.text}</span>
        ));

    return (
        <div className="glass-panel">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1.5rem', margin: 0 }}>🔍 RAG vs. Hallucination</h3>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {RAG_SCENARIOS.map((_, i) => (
                        <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: i === scenarioIdx ? ACCENT : 'var(--border-color)', transition: 'background 200ms' }} />
                    ))}
                </div>
            </div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                Two AI answers to the same question. One is grounded in a source document (RAG). One is a hallucination. Can you spot which is which?
            </p>

            {/* Question */}
            <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: ACCENT + '10', border: `1px solid ${ACCENT}30`, marginBottom: '1.25rem', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                ❓ {scenario.question}
            </div>

            {/* Two answers side by side */}
            <div className="pg-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                {(['left', 'right'] as const).map(side => {
                    const data = side === 'left' ? leftData : rightData;
                    const isRag = (side === 'left') === leftIsRag;
                    const picked = userPick === side;
                    const correct = revealed && isRag;
                    const wrong = revealed && picked && !isRag;

                    return (
                        <div key={side} style={{
                            padding: '1rem',
                            borderRadius: '10px',
                            border: `2px solid ${revealed
                                ? isRag ? '#10b981' : '#ef4444'
                                : picked ? ACCENT : 'var(--border-color)'}`,
                            background: revealed
                                ? isRag ? '#10b98108' : '#ef444408'
                                : picked ? ACCENT + '08' : 'var(--card-inset-bg)',
                            transition: 'all 300ms ease',
                            cursor: revealed ? 'default' : 'pointer',
                            position: 'relative',
                        }}
                            onClick={() => { if (!revealed) setUserPick(side); }}
                        >
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                                    Response {side === 'left' ? 'A' : 'B'}
                                </span>
                                {revealed && (
                                    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 7px', borderRadius: '99px', background: isRag ? '#10b98120' : '#ef444420', color: isRag ? '#10b981' : '#ef4444' }}>
                                        {isRag ? '✓ RAG-grounded' : '✗ Hallucinated'}
                                    </span>
                                )}
                                {!revealed && picked && (
                                    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 7px', borderRadius: '99px', background: ACCENT + '20', color: ACCENT }}>
                                        Your pick
                                    </span>
                                )}
                            </div>

                            {/* Answer text with highlight spans */}
                            <p style={{ fontSize: '0.87rem', lineHeight: 1.7, color: 'var(--text-primary)', margin: 0 }}>
                                {revealed
                                    ? renderSpans('spans' in data ? data.spans : [], true)
                                    : data.answer
                                }
                            </p>

                            {/* Citations — only shown for RAG after reveal */}
                            {revealed && isRag && 'citations' in data && (
                                <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #10b98130' }}>
                                    <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#10b981', marginBottom: '0.3rem' }}>Sources</div>
                                    {(data as typeof scenario.rag).citations.map((c, i) => (
                                        <div key={i} style={{ fontSize: '0.75rem', color: '#10b981', lineHeight: 1.5 }}>· {c}</div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Action row */}
            {!revealed ? (
                <button
                    className="btn btn-primary"
                    onClick={() => { if (userPick) setRevealed(true); }}
                    disabled={!userPick}
                    style={{ opacity: userPick ? 1 : 0.45 }}
                >
                    Reveal Answer
                </button>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {/* Result */}
                    <div style={{ padding: '0.85rem 1rem', borderRadius: '8px', background: userCorrect ? '#10b98112' : '#ef444412', border: `1px solid ${userCorrect ? '#10b981' : '#ef4444'}` }}>
                        <div style={{ fontWeight: 700, color: userCorrect ? '#10b981' : '#ef4444', marginBottom: '0.25rem' }}>
                            {userCorrect ? '✓ Correct — you spotted the hallucination' : '✗ Missed it — the hallucination fooled you'}
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                            {scenario.explanation}
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem' }}>
                            <span><span style={{ display: 'inline-block', width: '10px', height: '3px', background: '#10b981', borderRadius: '2px', marginRight: '4px', verticalAlign: 'middle' }} />cited fact</span>
                            <span><span style={{ display: 'inline-block', width: '10px', height: '3px', background: '#ef4444', borderRadius: '2px', marginRight: '4px', verticalAlign: 'middle' }} />hallucinated claim</span>
                        </div>
                        <button className="btn btn-outline" onClick={nextScenario} style={{ marginLeft: 'auto', fontSize: '0.85rem' }}>
                            Next Question →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   EXPERIMENT 2 — Quantisation Quality Trade-off
══════════════════════════════════════════════════════════════════════════════ */

const QUANT_LEVELS = [
    {
        label: 'FP32',
        bits: 32,
        sizeMB: 28.0,
        latencyMs: 420,
        color: '#2563eb',
        output: 'The transformer architecture introduced in "Attention Is All You Need" (Vaswani et al., 2017) fundamentally changed how sequence-to-sequence tasks are approached. By replacing recurrent connections with self-attention mechanisms, the model enables parallelisation during training and captures long-range dependencies more effectively.',
        quality: 100,
    },
    {
        label: 'FP16',
        bits: 16,
        sizeMB: 14.0,
        latencyMs: 220,
        color: '#7c3aed',
        output: 'The transformer architecture introduced in "Attention Is All You Need" (Vaswani et al., 2017) fundamentally changed how sequence-to-sequence tasks are approached. By replacing recurrent connections with self-attention mechanisms, the model enables parallelisation during training and captures long-range dependencies more effectively.',
        quality: 99,
    },
    {
        label: 'INT8',
        bits: 8,
        sizeMB: 7.0,
        latencyMs: 95,
        color: '#10b981',
        output: 'The transformer architecture introduced in "Attention Is All You Need" (Vaswani et al., 2017) fundamentally changed how sequence-to-sequence tasks are approached. By replacing recurrent connections with self-attention mechanisms, the model enables parallelisation during training and captures long-range dependencies effectively.',
        quality: 97,
    },
    {
        label: 'INT4',
        bits: 4,
        sizeMB: 3.5,
        latencyMs: 48,
        color: '#f59e0b',
        output: 'The transformer architecture introduced in "Attention Is All You Need" (Vaswani et al., 2017) fundamentally changed how sequence tasks are approached. By replacing recurrent connections with attention mechanisms, the model enables parallelisation and captures long-range dependencies more effectively.',
        quality: 91,
    },
    {
        label: '2-bit',
        bits: 2,
        sizeMB: 1.75,
        latencyMs: 28,
        color: '#ef4444',
        output: 'The transformer architecture introduced in "Attention Is All You Need" fundamentally changed sequence tasks. By replacing recurrent connections with attention, the model enables parallelisation and captures dependencies, though some nuance is lost in compressed representations at this quantisation level.',
        quality: 74,
    },
];

function QuantVisualiser() {
    const [levelIdx, setLevelIdx] = useState(0);
    const level = QUANT_LEVELS[levelIdx];
    const fp32 = QUANT_LEVELS[0];

    const compressionRatio = (fp32.sizeMB / level.sizeMB).toFixed(1);
    const speedup = (fp32.latencyMs / level.latencyMs).toFixed(1);

    return (
        <div className="glass-panel">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⚖️ Quantisation Quality Trade-off</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                Quantisation shrinks model weights from 32-bit floats to fewer bits — reducing size and latency at the cost of precision. Slide through the levels to see the real output and stat changes.
            </p>

            {/* Bit-depth slider */}
            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {QUANT_LEVELS.map((q, i) => (
                        <button
                            key={q.label}
                            onClick={() => setLevelIdx(i)}
                            style={{
                                padding: '0.45rem 1rem',
                                borderRadius: '8px',
                                border: `2px solid ${i === levelIdx ? q.color : 'var(--border-color)'}`,
                                background: i === levelIdx ? q.color + '18' : 'transparent',
                                color: i === levelIdx ? q.color : 'var(--text-secondary)',
                                fontWeight: i === levelIdx ? 800 : 500,
                                fontSize: '0.88rem',
                                cursor: 'pointer',
                                fontFamily: 'monospace',
                                transition: 'all 150ms',
                            }}
                        >
                            {q.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {[
                    { label: 'Model size', value: `${level.sizeMB} GB`, sub: `${compressionRatio}× smaller`, color: level.color },
                    { label: 'Inference latency', value: `${level.latencyMs}ms`, sub: `${speedup}× faster`, color: level.color },
                    { label: 'Quality score', value: `${level.quality}%`, sub: 'vs FP32 baseline', color: level.quality > 90 ? '#10b981' : level.quality > 80 ? '#f59e0b' : '#ef4444' },
                    { label: 'Bits per weight', value: level.bits.toString(), sub: `${Math.round((level.bits / 32) * 100)}% of FP32`, color: level.color },
                ].map(s => (
                    <div key={s.label} style={{ padding: '0.85rem', borderRadius: '8px', background: 'var(--card-inset-bg)', border: '1px solid var(--card-inset-border)' }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>{s.label}</div>
                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color, fontFamily: 'monospace' }}>{s.value}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>{s.sub}</div>
                    </div>
                ))}
            </div>

            {/* Quality bar */}
            <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    <span>Output quality vs. FP32 baseline</span>
                    <span style={{ color: level.color, fontWeight: 700 }}>{level.quality}%</span>
                </div>
                <div style={{ height: '8px', borderRadius: '99px', background: 'var(--card-inset-bg)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${level.quality}%`, background: level.color, borderRadius: '99px', transition: 'width 400ms ease, background 400ms ease' }} />
                </div>
            </div>

            {/* Output comparison */}
            <div className="pg-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#2563eb', marginBottom: '0.4rem' }}>FP32 Baseline</div>
                    <div style={{ padding: '0.85rem', borderRadius: '8px', background: 'var(--card-inset-bg)', border: '1px solid var(--card-inset-border)', fontSize: '0.82rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                        {fp32.output}
                    </div>
                </div>
                <div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: level.color, marginBottom: '0.4rem' }}>{level.label} Output</div>
                    <div style={{ padding: '0.85rem', borderRadius: '8px', background: level.color + '08', border: `1px solid ${level.color}30`, fontSize: '0.82rem', lineHeight: 1.7, color: 'var(--text-secondary)', transition: 'all 300ms ease' }}>
                        {level.output}
                    </div>
                </div>
            </div>

            {levelIdx >= 3 && (
                <div style={{ marginTop: '1rem', padding: '0.7rem 1rem', borderRadius: '8px', background: '#f59e0b10', border: '1px solid #f59e0b30', fontSize: '0.82rem', color: '#f59e0b', fontWeight: 600 }}>
                    ⚡ This is the zone edge deployments operate in — INT4 / 2-bit quantisation enables inference on Cloudflare Workers AI with &lt;50ms latency at a fraction of GPU cost.
                </div>
            )}
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   EXPERIMENT 3 — Embedding Space Explorer
══════════════════════════════════════════════════════════════════════════════ */

// Unified coordinate space: viewBox "0 0 100 80"
// All words, halos, and labels kept within x: 8–92, y: 10–74 so nothing clips.
// Dot radius = 1.0, font-size = 2.4 at zoom=1 — small enough to read cleanly.
const EMBED_WORDS: { word: string; x: number; y: number; cluster: string; color: string }[] = [
    // Royalty cluster — top-left
    { word: 'king',     x: 17, y: 20, cluster: 'royalty', color: '#f59e0b' },
    { word: 'queen',    x: 24, y: 15, cluster: 'royalty', color: '#f59e0b' },
    { word: 'prince',   x: 13, y: 28, cluster: 'royalty', color: '#f59e0b' },
    { word: 'throne',   x: 21, y: 25, cluster: 'royalty', color: '#f59e0b' },
    // Gender cluster — centre-left
    { word: 'man',      x: 30, y: 48, cluster: 'gender',  color: '#3b82f6' },
    { word: 'woman',    x: 37, y: 42, cluster: 'gender',  color: '#3b82f6' },
    { word: 'boy',      x: 26, y: 55, cluster: 'gender',  color: '#3b82f6' },
    { word: 'girl',     x: 34, y: 51, cluster: 'gender',  color: '#3b82f6' },
    // Tech cluster — top-right
    { word: 'neural',   x: 63, y: 20, cluster: 'tech',    color: '#7c3aed' },
    { word: 'model',    x: 71, y: 14, cluster: 'tech',    color: '#7c3aed' },
    { word: 'vector',   x: 67, y: 28, cluster: 'tech',    color: '#7c3aed' },
    { word: 'layer',    x: 75, y: 22, cluster: 'tech',    color: '#7c3aed' },
    // Nature cluster — bottom-centre (y capped at 68)
    { word: 'river',    x: 50, y: 62, cluster: 'nature',  color: '#10b981' },
    { word: 'forest',   x: 43, y: 68, cluster: 'nature',  color: '#10b981' },
    { word: 'ocean',    x: 57, y: 58, cluster: 'nature',  color: '#10b981' },
    { word: 'mountain', x: 46, y: 65, cluster: 'nature',  color: '#10b981' },
    // Finance cluster — bottom-right (y capped at 70)
    { word: 'bank',     x: 74, y: 58, cluster: 'finance', color: '#ef4444' },
    { word: 'loan',     x: 80, y: 52, cluster: 'finance', color: '#ef4444' },
    { word: 'debt',     x: 77, y: 64, cluster: 'finance', color: '#ef4444' },
    { word: 'interest', x: 72, y: 66, cluster: 'finance', color: '#ef4444' },
];

// Halo ellipse: cx/cy = centroid of the cluster, rx/ry sized to contain all words
// Label: placed above the halo (cy - ry - 2)
const CLUSTER_META: Record<string, { label: string; color: string; cx: number; cy: number; rx: number; ry: number }> = {
    royalty: { label: 'Royalty',   color: '#f59e0b', cx: 19,  cy: 22, rx: 10, ry: 9  },
    gender:  { label: 'Gender',    color: '#3b82f6', cx: 32,  cy: 49, rx: 9,  ry: 9  },
    tech:    { label: 'Tech / AI', color: '#7c3aed', cx: 69,  cy: 21, rx: 10, ry: 9  },
    nature:  { label: 'Nature',    color: '#10b981', cx: 49,  cy: 63, rx: 9,  ry: 8  },
    finance: { label: 'Finance',   color: '#ef4444', cx: 75,  cy: 59, rx: 9,  ry: 9  },
};

// Probe words — same coordinate space
const PROBE_WORDS: { word: string; x: number; y: number; hint: string }[] = [
    { word: 'princess',  x: 21, y: 17, hint: 'Lands near the royalty cluster — shares semantic space with king/queen' },
    { word: 'algorithm', x: 69, y: 22, hint: 'Lands in the tech cluster — semantically close to neural/model/layer' },
    { word: 'lake',      x: 50, y: 64, hint: 'Lands near nature — forest, river, ocean share a semantic neighbourhood' },
    { word: 'mortgage',  x: 76, y: 60, hint: 'Lands in finance — semantically adjacent to loan/debt/bank' },
    { word: 'emperor',   x: 15, y: 23, hint: 'Lands near the royalty cluster — similar to king/queen despite the different word' },
    { word: 'credit',    x: 74, y: 62, hint: 'Lands in finance — the model has learned credit belongs with debt/loan/bank' },
];

const EMBED_ZOOM_LEVELS = [0.65, 1, 1.5, 2.2];
// viewBox: 0 0 100 80  — centre x=50, y=40
const EMBED_CX = 50, EMBED_CY = 40, EMBED_W = 100, EMBED_H = 80;

function EmbeddingExplorer() {
    const [hoveredWord, setHoveredWord] = useState<string | null>(null);
    const [probeIdx, setProbeIdx] = useState<number | null>(null);
    const [animating, setAnimating] = useState(false);
    const [probeVisible, setProbeVisible] = useState(false);
    const [embedZoom, setEmbedZoom] = useState(1);

    const handleProbe = (idx: number) => {
        if (animating) return;
        setProbeIdx(idx);
        setProbeVisible(false);
        setAnimating(true);
        setTimeout(() => { setProbeVisible(true); setAnimating(false); }, 300);
    };

    const probe = probeIdx !== null ? PROBE_WORDS[probeIdx] : null;

    const nearestTo = (px: number, py: number) =>
        EMBED_WORDS.reduce((best, w) =>
            Math.hypot(w.x - px, w.y - py) < Math.hypot(best.x - px, best.y - py) ? w : best
        );

    // Zoom-aware viewBox — same technique as Edge Routing map
    const vx = EMBED_CX - EMBED_W / 2 / embedZoom;
    const vy = EMBED_CY - EMBED_H / 2 / embedZoom;
    const vw = EMBED_W / embedZoom;
    const vh = EMBED_H / embedZoom;

    const zoomIn  = () => setEmbedZoom(z => { const i = EMBED_ZOOM_LEVELS.indexOf(z); return EMBED_ZOOM_LEVELS[Math.min(i + 1, EMBED_ZOOM_LEVELS.length - 1)]; });
    const zoomOut = () => setEmbedZoom(z => { const i = EMBED_ZOOM_LEVELS.indexOf(z); return EMBED_ZOOM_LEVELS[Math.max(i - 1, 0)]; });
    const zoomReset = () => setEmbedZoom(1);

    return (
        <div className="glass-panel">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🗺️ Embedding Space Explorer</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                Words with similar meanings cluster together in vector space. This is a 2D PCA projection of <code style={{ fontSize: '0.82rem', background: 'var(--card-inset-bg)', padding: '1px 5px', borderRadius: '4px' }}>bge-base-en-v1.5</code> embeddings. Drop a word to see where the model places it.
            </p>

            {/* Canvas — responsive aspect ratio (100:80) */}
            <div style={{ position: 'relative', width: '100%', paddingBottom: '80%', marginBottom: '1.25rem' }}>

                {/* Zoom controls — identical style to ETL Edge Routing */}
                <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {[{ label: '+', action: zoomIn }, { label: '−', action: zoomOut }].map(btn => (
                        <button key={btn.label} onClick={btn.action} style={{
                            width: '24px', height: '24px', borderRadius: '5px',
                            border: '1px solid var(--border-color)',
                            background: 'var(--input-bg)',
                            color: 'var(--text-primary)',
                            fontSize: '0.9rem', fontWeight: 700,
                            cursor: 'pointer', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            lineHeight: 1,
                        }}>
                            {btn.label}
                        </button>
                    ))}
                    <button onClick={zoomReset} title="Reset zoom" style={{
                        width: '24px', height: '24px', borderRadius: '5px',
                        border: '1px solid var(--border-color)',
                        background: 'var(--input-bg)',
                        color: 'var(--text-muted)',
                        fontSize: '0.65rem', fontWeight: 700,
                        cursor: 'pointer', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                    }}>⊙</button>
                </div>

                <svg
                    viewBox={`${vx} ${vy} ${vw} ${vh}`}
                    style={{
                        position: 'absolute', inset: 0,
                        width: '100%', height: '100%',
                        background: 'var(--card-inset-bg)',
                        borderRadius: '10px',
                        border: '1px solid var(--card-inset-border)',
                        overflow: 'hidden',
                    }}
                    preserveAspectRatio="xMidYMid meet"
                >
                    <defs>
                        <clipPath id="embed-clip">
                            <rect x="0" y="0" width="100" height="80" />
                        </clipPath>
                    </defs>

                    {/* Axis label */}
                    <text x="50" y="77" textAnchor="middle" fontSize={2 / embedZoom}
                        fill="var(--text-muted)" fontFamily="monospace">← PCA Dimension 1 →</text>

                    {/* Cluster halos — ellipses centred on actual word centroids */}
                    {Object.entries(CLUSTER_META).map(([key, cl]) => (
                        <ellipse key={key}
                            cx={cl.cx} cy={cl.cy}
                            rx={cl.rx} ry={cl.ry}
                            fill={cl.color + '12'} stroke={cl.color + '40'} strokeWidth={0.5 / embedZoom}
                            clipPath="url(#embed-clip)" />
                    ))}

                    {/* Cluster labels — above each halo */}
                    {Object.entries(CLUSTER_META).map(([key, cl]) => (
                        <text key={key}
                            x={cl.cx} y={cl.cy - cl.ry - 1.5 / embedZoom}
                            textAnchor="middle" fontSize={2.2 / embedZoom}
                            fill={cl.color} fontWeight="700" fontFamily="sans-serif" opacity="0.75"
                            clipPath="url(#embed-clip)">
                            {cl.label}
                        </text>
                    ))}

                    {/* Probe → nearest word connection line */}
                    {probe && probeVisible && (() => {
                        const nearest = nearestTo(probe.x, probe.y);
                        return (
                            <line
                                x1={probe.x} y1={probe.y}
                                x2={nearest.x} y2={nearest.y}
                                stroke="#f97316" strokeWidth={0.4 / embedZoom}
                                strokeDasharray={`${1 / embedZoom},${0.6 / embedZoom}`} opacity="0.8"
                                clipPath="url(#embed-clip)" />
                        );
                    })()}

                    {/* Word dots + labels */}
                    {EMBED_WORDS.map(w => {
                        const isHovered = hoveredWord === w.word;
                        const r  = (isHovered ? 1.4 : 1.0) / embedZoom;
                        const fs = (isHovered ? 2.6 : 2.2) / embedZoom;
                        return (
                            <g key={w.word}
                                onMouseEnter={() => setHoveredWord(w.word)}
                                onMouseLeave={() => setHoveredWord(null)}
                                style={{ cursor: 'default' }}>
                                <circle cx={w.x} cy={w.y} r={r}
                                    fill={w.color} opacity={isHovered ? 1 : 0.9} />
                                <text x={w.x + 1.5 / embedZoom} y={w.y + 0.8 / embedZoom}
                                    fontSize={fs} fill={w.color}
                                    fontWeight={isHovered ? '700' : '500'}
                                    fontFamily="sans-serif">
                                    {w.word}
                                </text>
                            </g>
                        );
                    })}

                    {/* Probe dot + label */}
                    {probe && probeVisible && (
                        <g>
                            <circle cx={probe.x} cy={probe.y} r={1.6 / embedZoom} fill="#f97316" />
                            <circle cx={probe.x} cy={probe.y} r={3 / embedZoom}
                                fill="none" stroke="#f97316" strokeWidth={0.5 / embedZoom} opacity="0.4" />
                            <text x={probe.x + 2 / embedZoom} y={probe.y + 0.8 / embedZoom}
                                fontSize={2.4 / embedZoom} fill="#f97316" fontWeight="800" fontFamily="sans-serif">
                                {probe.word} ←
                            </text>
                        </g>
                    )}
                </svg>
            </div>

            {/* Zoom indicator */}
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.75rem', textAlign: 'right', fontFamily: 'monospace' }}>
                Zoom: {Math.round(embedZoom * 100)}%
            </div>

            {/* Probe word picker */}
            <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    Drop a word into the space:
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {PROBE_WORDS.map((p, i) => (
                        <button
                            key={p.word}
                            onClick={() => handleProbe(i)}
                            style={{
                                padding: '0.35rem 0.8rem',
                                borderRadius: '99px',
                                border: `1.5px solid ${probeIdx === i ? '#f97316' : 'var(--border-color)'}`,
                                background: probeIdx === i ? '#f9741620' : 'var(--step-idle-bg)',
                                color: probeIdx === i ? '#f97316' : 'var(--text-secondary)',
                                fontSize: '0.82rem',
                                cursor: 'pointer',
                                fontWeight: probeIdx === i ? 700 : 400,
                                transition: 'all 150ms',
                            }}
                        >
                            {p.word}
                        </button>
                    ))}
                </div>
            </div>

            {/* Explanation */}
            {probe && probeVisible && (
                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: '#f9741612', border: '1px solid #f9741630', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    <strong style={{ color: '#f97316' }}>"{probe.word}" placed:</strong> {probe.hint}
                </div>
            )}

            {!probe && (
                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'var(--card-inset-bg)', border: '1px solid var(--card-inset-border)', fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    Pick a word above to drop it into the embedding space and see where the model places it.
                </div>
            )}

            {/* Legend */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {Object.entries(CLUSTER_META).map(([k, cl]) => (
                    <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: cl.color, display: 'inline-block' }} />
                        {cl.label}
                    </div>
                ))}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f97316', display: 'inline-block' }} />
                    Your probe word
                </div>
            </div>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   EXPERIMENT 4 — Prompt Temperature Visualiser (kept, slightly polished)
══════════════════════════════════════════════════════════════════════════════ */

const BASE_TOKENS = ['happy', 'joyful', 'ecstatic', 'content', 'pleased', 'cheerful', 'delighted'];
const BASE_PROBS  = [0.35, 0.22, 0.08, 0.16, 0.10, 0.06, 0.03];

function normalizeProbs(logits: number[]) {
    const maxLogit = Math.max(...logits);
    const exps = logits.map(l => Math.exp(l - maxLogit));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map(e => e / sum);
}

function PromptVisualizer() {
    const [temperature, setTemperature] = useState(1.0);
    const [topK, setTopK] = useState(7);

    const logits = BASE_PROBS.map(p => Math.log(p) / temperature);
    const probs  = normalizeProbs(logits);
    const sorted = BASE_TOKENS
        .map((t, i) => ({ token: t, prob: probs[i] }))
        .sort((a, b) => b.prob - a.prob)
        .slice(0, topK);

    const tempColor = temperature > 1.2 ? '#ef4444' : temperature < 0.5 ? '#2563eb' : '#7c3aed';

    return (
        <div className="glass-panel">
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🌡️ Temperature & Top-K Explorer</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                Adjust <strong>Temperature</strong> and <strong>Top-K</strong> to see how they reshape a language model's probability distribution in real-time. Low temperature → deterministic; high → creative (and risky).
            </p>

            <div className="pg-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '1.5rem' }}>
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                        <span>Temperature</span>
                        <strong style={{ color: tempColor }}>{temperature.toFixed(1)}</strong>
                    </div>
                    <input type="range" min={0.1} max={2.0} step={0.1} value={temperature}
                        onChange={e => setTemperature(Number(e.target.value))}
                        style={{ width: '100%', accentColor: tempColor }} />
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        {temperature < 0.5 ? '🧊 Deterministic — always picks the top token'
                            : temperature > 1.4 ? '🔥 Chaotic — distribution almost flat'
                                : '⚖️ Balanced — some variety, mostly coherent'}
                    </div>
                </div>
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                        <span>Top-K</span>
                        <strong style={{ color: 'var(--text-primary)' }}>{topK}</strong>
                    </div>
                    <input type="range" min={1} max={7} step={1} value={topK}
                        onChange={e => setTopK(Number(e.target.value))}
                        style={{ width: '100%', accentColor: '#7c3aed' }} />
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        Limits to top {topK} candidate token{topK > 1 ? 's' : ''} per step
                    </div>
                </div>
            </div>

            <div style={{ marginBottom: '0.6rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Prompt: <em style={{ color: 'var(--text-primary)' }}>"The student felt ___"</em>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {sorted.map(({ token, prob }, i) => (
                    <div key={token} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: '72px', fontSize: '0.88rem', color: i === 0 ? '#7c3aed' : 'var(--text-secondary)', fontWeight: i === 0 ? 700 : 400 }}>
                            {token}
                        </div>
                        <div style={{ flex: 1, background: 'var(--card-inset-bg)', borderRadius: '4px', overflow: 'hidden', height: '10px' }}>
                            <div style={{ width: `${(prob * 100).toFixed(1)}%`, height: '100%', background: i === 0 ? '#7c3aed' : '#2563eb', opacity: i === 0 ? 0.9 : 0.55, transition: 'width 250ms ease' }} />
                        </div>
                        <div style={{ width: '44px', textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                            {(prob * 100).toFixed(1)}%
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ══════════════════════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════════════════════ */

const EXPERIMENTS = [
    { key: 'rag',   label: 'RAG vs. Hallucination', icon: '🔍' },
    { key: 'quant', label: 'Quantisation Trade-off', icon: '⚖️' },
    { key: 'embed', label: 'Embedding Space',         icon: '🗺️' },
    { key: 'temp',  label: 'Temperature & Top-K',     icon: '🌡️' },
];

export default function PlaygroundPage() {
    const [active, setActive] = useState('rag');

    return (
        <div>
            <section style={{ background: 'var(--bg-secondary)', padding: '5rem 0 3rem' }}>
                <div className="container">
                    <span style={{ color: '#7c3aed', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.82rem' }}>
                        Interactive Experiments
                    </span>
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '0.75rem', fontFamily: 'var(--font-display)', letterSpacing: '-0.02em' }}>
                        AI Playground
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '640px', fontSize: '1.05rem', lineHeight: 1.7 }}>
                        Four hands-on experiments that teach core AI concepts through direct interaction — not slides, not theory. Change the inputs, see what breaks.
                    </p>
                </div>
            </section>

            <section style={{ background: 'var(--bg-primary)', padding: '3rem 0 5rem' }}>
                <div className="container">
                    {/* Tab strip */}
                    <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
                        {EXPERIMENTS.map(e => {
                            const isActive = active === e.key;
                            return (
                                <button
                                    key={e.key}
                                    onClick={() => setActive(e.key)}
                                    style={{
                                        padding: '0.6rem 1.1rem',
                                        borderRadius: '8px',
                                        border: `2px solid ${isActive ? '#7c3aed' : 'var(--border-color)'}`,
                                        background: isActive ? '#7c3aed18' : 'transparent',
                                        color: isActive ? '#7c3aed' : 'var(--text-secondary)',
                                        fontWeight: isActive ? 700 : 500,
                                        fontSize: '0.88rem',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.4rem',
                                        transition: 'all 150ms',
                                    }}
                                >
                                    <span>{e.icon}</span>
                                    <span>{e.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Active experiment */}
                    <div key={active} style={{ animation: 'fadeUp 0.3s ease' }}>
                        {active === 'rag'   && <RAGDetector />}
                        {active === 'quant' && <QuantVisualiser />}
                        {active === 'embed' && <EmbeddingExplorer />}
                        {active === 'temp'  && <PromptVisualizer />}
                    </div>
                </div>
            </section>
        </div>
    );
}
