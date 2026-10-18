'use client';

import React, { useState, useEffect, useRef } from 'react';

// ── Types ─────────────────────────────────────────────────────────────────────
type ScenarioKey = 'batch' | 'routing' | 'cost';

// ── Edge nodes for the world map ──────────────────────────────────────────────
const EDGE_NODES = [
    { id: 'sjc', label: 'San Jose', x: 8, y: 38, region: 'us-west' },
    { id: 'iad', label: 'Ashburn', x: 22, y: 35, region: 'us-east' },
    { id: 'ord', label: 'Chicago', x: 19, y: 32, region: 'us-central' },
    { id: 'lhr', label: 'London', x: 46, y: 25, region: 'eu-west' },
    { id: 'fra', label: 'Frankfurt', x: 50, y: 24, region: 'eu-central' },
    { id: 'sin', label: 'Singapore', x: 74, y: 55, region: 'ap-southeast' },
    { id: 'nrt', label: 'Tokyo', x: 83, y: 32, region: 'ap-northeast' },
    { id: 'syd', label: 'Sydney', x: 86, y: 72, region: 'ap-south' },
    { id: 'gru', label: 'São Paulo', x: 30, y: 67, region: 'sa-east' },
    { id: 'dxb', label: 'Dubai', x: 59, y: 42, region: 'me-south' },
];

const BASE_LATENCIES: Record<string, number> = {
    sjc: 18, iad: 24, ord: 28, lhr: 42, fra: 45,
    sin: 67, nrt: 72, syd: 89, gru: 95, dxb: 78,
};

// ── Batch processing log lines ────────────────────────────────────────────────
const BATCH_LOGS: { delay: number; text: string; type: 'info' | 'success' | 'warn' }[] = [
    { delay: 0,    type: 'info',    text: 'Initializing edge workers across 3 PoPs...' },
    { delay: 320,  type: 'info',    text: 'Ingesting source corpus — 847 documents queued' },
    { delay: 680,  type: 'info',    text: 'Chunking: splitting docs into 512-token segments' },
    { delay: 1050, type: 'info',    text: 'Embedding batch 1/12 — bge-base-en-v1.5 (768-dim)' },
    { delay: 1400, type: 'info',    text: 'Embedding batch 2/12 — 2,048 vectors generated' },
    { delay: 1750, type: 'info',    text: 'Embedding batch 3/12 — edge cache hit: 14%' },
    { delay: 2100, type: 'info',    text: 'Embedding batch 4/12...' },
    { delay: 2300, type: 'warn',    text: 'Worker sjc-02 throttled — redistributing to fra-01' },
    { delay: 2500, type: 'info',    text: 'Embedding batch 5/12 — 4,096 vectors accumulated' },
    { delay: 2850, type: 'info',    text: 'Embedding batches 6–12 — parallel execution' },
    { delay: 3200, type: 'success', text: 'All 8,192 vectors generated in 3.2s' },
    { delay: 3400, type: 'info',    text: 'Upserting to Cloudflare Vectorize index...' },
    { delay: 3700, type: 'success', text: 'Index upsert complete — 8,192 vectors stored' },
    { delay: 3900, type: 'info',    text: 'Running metadata tagging pass (doc IDs, timestamps)' },
    { delay: 4200, type: 'success', text: '✓ Pipeline complete — 847 docs indexed in 4.2s' },
    { delay: 4400, type: 'success', text: '✓ Legacy equivalent: ~38s on always-on VM cluster' },
    { delay: 4600, type: 'success', text: '✓ Cost: $0.0018 vs $1.42 legacy — 788× efficiency gain' },
];

// ── Architecture nodes / edges — pixel coords in a 700×200 viewBox ───────────
const ARCH_NODES = [
    { id: 'src',    label: 'Data Sources',       sub: 'PDFs, APIs, DBs',      x: 60,  y: 100, color: '#6b7280' },
    { id: 'ingest', label: 'Edge Ingestion',      sub: 'CF Workers',           x: 180, y: 100, color: '#2563eb' },
    { id: 'embed',  label: 'Embedding Service',   sub: 'bge-base-en-v1.5',    x: 310, y: 50,  color: '#7c3aed' },
    { id: 'vector', label: 'Vector Store',        sub: 'CF Vectorize',         x: 450, y: 50,  color: '#7c3aed' },
    { id: 'cache',  label: 'Response Cache',      sub: 'CF KV + R2',           x: 310, y: 150, color: '#059669' },
    { id: 'llm',    label: 'LLM Inference',       sub: 'llama-3-8b / mistral', x: 450, y: 150, color: '#dc2626' },
    { id: 'client', label: 'Client',              sub: 'SSE stream',           x: 580, y: 100, color: '#d97706' },
];

const ARCH_EDGES = [
    { from: 'src',    to: 'ingest',  label: 'raw docs' },
    { from: 'ingest', to: 'embed',   label: 'chunks' },
    { from: 'embed',  to: 'vector',  label: '768-dim vectors' },
    { from: 'ingest', to: 'cache',   label: 'cache check' },
    { from: 'vector', to: 'llm',     label: 'k-NN context' },
    { from: 'llm',    to: 'client',  label: 'SSE stream' },
    { from: 'cache',  to: 'client',  label: 'cache hit' },
];

// ── Cost model ────────────────────────────────────────────────────────────────
const MODEL_COSTS: Record<string, { label: string; legacyMult: number; edgeMult: number }> = {
    small:  { label: 'Small (7B)',   legacyMult: 1.0,  edgeMult: 1.0  },
    medium: { label: 'Medium (13B)', legacyMult: 1.8,  edgeMult: 1.35 },
    large:  { label: 'Large (70B)',  legacyMult: 3.6,  edgeMult: 2.1  },
};

function calcCosts(ingestGB: number, queryRps: number, modelKey: string) {
    const m = MODEL_COSTS[modelKey];
    const legacy = (ingestGB * 12 + queryRps * 4.2 + 180) * m.legacyMult;
    const edge   = (ingestGB * 1.8 + queryRps * 0.65 + 22) * m.edgeMult;
    return { legacy: Math.round(legacy), edge: Math.round(edge) };
}

// ── SVG helpers — pixel coords in a 700×200 viewBox ──────────────────────────
const NW = 104, NH = 44; // node box dimensions

function NodeBox({ n, highlight }: { n: typeof ARCH_NODES[0]; highlight: boolean }) {
    return (
        <g>
            <rect
                x={n.x - NW / 2} y={n.y - NH / 2}
                width={NW} height={NH} rx={7}
                fill={highlight ? n.color + '1a' : '#f8f8f600'}
                stroke={highlight ? n.color : '#00000018'}
                strokeWidth={highlight ? 1.5 : 1}
                style={{ transition: 'all 0.3s ease' }}
            />
            <text x={n.x} y={n.y - 7} textAnchor="middle"
                fill={highlight ? n.color : '#4a4a4a'}
                fontSize={10} fontWeight={600} fontFamily="Outfit, sans-serif"
                style={{ transition: 'fill 0.3s ease' }}>
                {n.label}
            </text>
            <text x={n.x} y={n.y + 9} textAnchor="middle"
                fill="#8a8a8a" fontSize={8} fontFamily="Inter, sans-serif">
                {n.sub}
            </text>
        </g>
    );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ETLVisualizer() {
    const [activeScenario, setActiveScenario] = useState<ScenarioKey>('batch');

    // Batch state
    const [batchRunning, setBatchRunning] = useState(false);
    const [batchDone, setBatchDone] = useState(false);
    const [logs, setLogs] = useState<typeof BATCH_LOGS>([]);
    const [batchProgress, setBatchProgress] = useState(0);
    const logRef = useRef<HTMLDivElement>(null);

    // Routing state
    const [selectedNode, setSelectedNode] = useState<string | null>(null);
    const [routingActive, setRoutingActive] = useState(false);
    const [clientLocation, setClientLocation] = useState<{ x: number; y: number } | null>(null);
    const [mapZoom, setMapZoom] = useState(1); // 1 = default, 1.5 = zoomed in, 0.75 = zoomed out
    const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const MAP_ZOOM_LEVELS = [0.65, 1, 1.4, 1.85];

    // Cost state
    const [ingestGB, setIngestGB] = useState(5);
    const [queryRps, setQueryRps] = useState(50);
    const [modelKey, setModelKey] = useState('small');
    const [highlightArch, setHighlightArch] = useState<string | null>(null);

    // Scenario switch resets
    useEffect(() => {
        setBatchRunning(false); setBatchDone(false); setLogs([]); setBatchProgress(0);
        setSelectedNode(null); setRoutingActive(false); setClientLocation(null);
    }, [activeScenario]);

    // Auto-scroll logs
    useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [logs]);

    // ── Batch runner ──
    const runBatch = () => {
        if (batchRunning) return;
        setBatchRunning(true); setBatchDone(false); setLogs([]); setBatchProgress(0);
        BATCH_LOGS.forEach(({ delay, text, type }) => {
            setTimeout(() => {
                setLogs(prev => [...prev, { delay, text, type }]);
                const pct = Math.round(((delay) / 4600) * 100);
                setBatchProgress(pct);
                if (delay >= 4600) { setBatchRunning(false); setBatchDone(true); setBatchProgress(100); }
            }, delay);
        });
    };

    // ── Routing click ──
    const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        setClientLocation({ x: xPct, y: yPct });
        setRoutingActive(true);
        // Find nearest node
        let bestId = EDGE_NODES[0].id;
        let bestDist = Infinity;
        EDGE_NODES.forEach(n => {
            const dist = Math.hypot(n.x - xPct, n.y - yPct);
            if (dist < bestDist) { bestDist = dist; bestId = n.id; }
        });
        if (animRef.current) clearTimeout(animRef.current);
        setSelectedNode(null);
        animRef.current = setTimeout(() => setSelectedNode(bestId), 600);
    };

    const costs = calcCosts(ingestGB, queryRps, modelKey);
    const savingPct = Math.round((1 - costs.edge / costs.legacy) * 100);

    const scenarios: { key: ScenarioKey; icon: string; label: string }[] = [
        { key: 'batch',   icon: '⚙️', label: 'Batch Processing' },
        { key: 'routing', icon: '🌐', label: 'Edge Routing' },
        { key: 'cost',    icon: '💰', label: 'Cost Calculator' },
    ];

    return (
        <div className="glass-panel" style={{ marginTop: '3rem' }}>

            {/* ── Header ── */}
            <h3 style={{ fontSize: '1.8rem', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--accent-purple)' }}>⚙️</span> AI Workload Optimizer
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.75rem', fontSize: '0.95rem', maxWidth: '680px' }}>
                Three interactive lenses into enterprise AI infrastructure — live batch pipeline execution, global edge-routing latency, and a detailed cost model comparing serverless edge to legacy cloud clusters.
            </p>

            {/* ── Scenario Tabs ── */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0' }}>
                {scenarios.map(s => (
                    <button key={s.key} onClick={() => setActiveScenario(s.key)}
                        style={{
                            padding: '0.55rem 1.1rem',
                            border: 'none',
                            borderBottom: `2.5px solid ${activeScenario === s.key ? 'var(--accent-purple)' : 'transparent'}`,
                            background: 'transparent',
                            color: activeScenario === s.key ? 'var(--accent-purple)' : 'var(--text-secondary)',
                            fontWeight: activeScenario === s.key ? 700 : 500,
                            fontSize: '0.88rem',
                            cursor: 'pointer',
                            transition: 'all 180ms ease',
                            display: 'flex', alignItems: 'center', gap: '0.4rem',
                            marginBottom: '-1px',
                        }}>
                        {s.icon} {s.label}
                    </button>
                ))}
            </div>

            {/* ══════════════════════════════════════════════════════════════ */}
            {/* SCENARIO 1 — Batch Processing */}
            {/* ══════════════════════════════════════════════════════════════ */}
            {activeScenario === 'batch' && (
                <div className="etl-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

                    {/* Left — controls + metrics */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ padding: '1.25rem', borderRadius: '10px', background: 'var(--card-inset-bg)', border: '1px solid var(--card-inset-border)' }}>
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                                Workload Configuration
                            </div>
                            {[
                                { label: 'Source documents', value: '847' },
                                { label: 'Chunk size', value: '512 tokens' },
                                { label: 'Embedding model', value: 'bge-base-en-v1.5' },
                                { label: 'Vector dimensions', value: '768' },
                                { label: 'Target store', value: 'Cloudflare Vectorize' },
                            ].map(row => (
                                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
                                    <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{row.value}</span>
                                </div>
                            ))}
                        </div>

                        {/* Progress bar */}
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                                <span>Pipeline progress</span>
                                <span style={{ color: 'var(--accent-purple)', fontWeight: 700 }}>{batchProgress}%</span>
                            </div>
                            <div style={{ height: '6px', background: 'var(--step-idle-bg)', borderRadius: '999px', overflow: 'hidden' }}>
                                <div style={{
                                    height: '100%', borderRadius: '999px',
                                    width: `${batchProgress}%`,
                                    background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-purple))',
                                    transition: 'width 300ms ease',
                                }} />
                            </div>
                        </div>

                        {/* Metrics row */}
                        {batchDone && (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', animation: 'fadeUp 0.4s ease' }}>
                                {[
                                    { label: 'Total time', value: '4.2s', color: 'var(--accent-blue)' },
                                    { label: 'Legacy time', value: '38s', color: '#ef4444' },
                                    { label: 'Edge cost', value: '$0.0018', color: 'var(--accent-purple)' },
                                    { label: 'Legacy cost', value: '$1.42', color: '#ef4444' },
                                ].map(m => (
                                    <div key={m.label} style={{ padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--step-idle-bg)', textAlign: 'center' }}>
                                        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: m.color, fontFamily: 'var(--font-display)' }}>{m.value}</div>
                                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{m.label}</div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <button className="btn btn-primary"
                            onClick={runBatch} disabled={batchRunning}
                            style={{ background: 'var(--accent-purple)', boxShadow: '0 0 14px rgba(124,58,237,0.3)', opacity: batchRunning ? 0.6 : 1 }}>
                            {batchRunning ? '⟳ Running pipeline...' : batchDone ? '↺ Run Again' : '▶ Initialize ETL Pipeline'}
                        </button>
                    </div>

                    {/* Right — live log terminal */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                            Live Execution Log
                        </div>
                        <div ref={logRef} style={{
                            flex: 1, minHeight: '320px', maxHeight: '360px',
                            overflowY: 'auto', padding: '0.85rem',
                            borderRadius: '10px', border: '1px solid var(--border-color)',
                            background: '#0f172a',
                            fontFamily: 'monospace', fontSize: '0.78rem', lineHeight: 1.7,
                        }}>
                            {logs.length === 0 && (
                                <span style={{ color: '#475569' }}>$ Awaiting pipeline initialization...</span>
                            )}
                            {logs.map((l, i) => (
                                <div key={i} style={{ color: l.type === 'success' ? '#4ade80' : l.type === 'warn' ? '#fbbf24' : '#94a3b8' }}>
                                    <span style={{ color: '#475569', userSelect: 'none' }}>
                                        [{String(Math.floor(l.delay / 1000)).padStart(2, '0')}.{String(l.delay % 1000).padStart(3, '0')}s]&nbsp;
                                    </span>
                                    {l.text}
                                </div>
                            ))}
                            {batchRunning && (
                                <span style={{ color: '#7c3aed', animation: 'blink 0.8s step-end infinite' }}>█</span>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════════════════════ */}
            {/* SCENARIO 2 — Edge Routing Map */}
            {/* ══════════════════════════════════════════════════════════════ */}
            {activeScenario === 'routing' && (
                <div className="etl-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>

                    {/* Left — compact map */}
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '0.75rem', lineHeight: 1.5 }}>
                            Click anywhere on the map to simulate a user request. The nearest edge PoP is selected automatically.
                        </p>

                        {/* Map container */}
                        <div style={{ position: 'relative', borderRadius: '10px', border: '1px solid var(--border-color)', overflow: 'hidden', background: 'var(--card-inset-bg)' }}>

                            {/* Zoom controls */}
                            <div style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                {[
                                    { label: '+', action: () => setMapZoom(z => { const i = MAP_ZOOM_LEVELS.indexOf(z); return MAP_ZOOM_LEVELS[Math.min(i + 1, MAP_ZOOM_LEVELS.length - 1)]; }) },
                                    { label: '−', action: () => setMapZoom(z => { const i = MAP_ZOOM_LEVELS.indexOf(z); return MAP_ZOOM_LEVELS[Math.max(i - 1, 0)]; }) },
                                ].map(btn => (
                                    <button key={btn.label} onClick={btn.action}
                                        style={{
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
                                <button onClick={() => { setMapZoom(1); setClientLocation(null); setSelectedNode(null); }}
                                    title="Reset"
                                    style={{
                                        width: '24px', height: '24px', borderRadius: '5px',
                                        border: '1px solid var(--border-color)',
                                        background: 'var(--input-bg)',
                                        color: 'var(--text-muted)',
                                        fontSize: '0.65rem', fontWeight: 700,
                                        cursor: 'pointer', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                    }}>⊙</button>
                            </div>

                            {/* SVG — viewBox shrinks as zoom increases, centred on 50,40 */}
                            <svg
                                viewBox={`${50 - 50 / mapZoom} ${40 - 40 / mapZoom} ${100 / mapZoom} ${80 / mapZoom}`}
                                style={{ width: '100%', aspectRatio: '5/3', display: 'block', cursor: 'crosshair' }}
                                onClick={handleMapClick}
                            >
                                {/* Grid */}
                                {[20, 40, 60, 80].map(x => (
                                    <line key={x} x1={x} y1={0} x2={x} y2={80} stroke="var(--border-color)" strokeWidth="0.2" />
                                ))}
                                {[20, 40, 60].map(y => (
                                    <line key={y} x1={0} y1={y} x2={100} y2={y} stroke="var(--border-color)" strokeWidth="0.2" />
                                ))}

                                {/* Arc: client → selected PoP */}
                                {clientLocation && selectedNode && (() => {
                                    const node = EDGE_NODES.find(n => n.id === selectedNode)!;
                                    const mx = (clientLocation.x + node.x) / 2;
                                    const my = Math.min(clientLocation.y, node.y) - 10;
                                    return (
                                        <path d={`M${clientLocation.x},${clientLocation.y} Q${mx},${my} ${node.x},${node.y}`}
                                            fill="none" stroke="#2563eb" strokeWidth="0.45"
                                            strokeDasharray="1,0.8" opacity={0.75}
                                            style={{ animation: 'dash 0.5s linear' }} />
                                    );
                                })()}

                                {/* Pulsing ring while routing */}
                                {clientLocation && !selectedNode && (
                                    <circle cx={clientLocation.x} cy={clientLocation.y} r="1.5" fill="#2563eb" opacity="0.6">
                                        <animate attributeName="r" values="1.5;3;1.5" dur="0.6s" repeatCount="indefinite" />
                                        <animate attributeName="opacity" values="0.6;0.2;0.6" dur="0.6s" repeatCount="indefinite" />
                                    </circle>
                                )}

                                {/* PoP nodes */}
                                {EDGE_NODES.map(node => {
                                    const isSel = node.id === selectedNode;
                                    const dotR = 1.5 / mapZoom;
                                    const fs = 2.6 / mapZoom;
                                    return (
                                        <g key={node.id}>
                                            {isSel && (
                                                <circle cx={node.x} cy={node.y} r={dotR * 2.5} fill="#2563eb" opacity="0.12">
                                                    <animate attributeName="r" values={`${dotR * 2};${dotR * 3.5};${dotR * 2}`} dur="1.5s" repeatCount="indefinite" />
                                                </circle>
                                            )}
                                            <circle cx={node.x} cy={node.y} r={isSel ? dotR * 1.5 : dotR}
                                                fill={isSel ? '#2563eb' : '#7c3aed'}
                                                stroke={isSel ? '#fff' : 'transparent'} strokeWidth={0.3 / mapZoom}
                                                style={{ transition: 'all 0.3s ease' }} />
                                            <text x={node.x} y={node.y - dotR - 0.8} textAnchor="middle"
                                                fill={isSel ? '#2563eb' : '#8a8a8a'} fontSize={fs}
                                                fontFamily="Inter, sans-serif"
                                                style={{ transition: 'fill 0.3s ease' }}>
                                                {node.label}
                                            </text>
                                        </g>
                                    );
                                })}

                                {/* Client pin */}
                                {clientLocation && (
                                    <g>
                                        <circle cx={clientLocation.x} cy={clientLocation.y} r={1.6 / mapZoom} fill="#d97706" />
                                        <text x={clientLocation.x} y={clientLocation.y - 3 / mapZoom}
                                            textAnchor="middle" fill="#d97706"
                                            fontSize={2.4 / mapZoom} fontFamily="Inter, sans-serif">You</text>
                                    </g>
                                )}
                            </svg>

                            {/* Legend */}
                            <div style={{ display: 'flex', gap: '0.75rem', padding: '0.5rem 0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                                {[
                                    { color: '#7c3aed', label: 'Edge PoP' },
                                    { color: '#d97706', label: 'You' },
                                    { color: '#2563eb', label: 'Routed PoP' },
                                ].map(l => (
                                    <span key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: l.color, display: 'inline-block', flexShrink: 0 }} />
                                        {l.label}
                                    </span>
                                ))}
                                <span style={{ marginLeft: 'auto', fontWeight: 600 }}>Zoom: {Math.round(mapZoom * 100)}%</span>
                            </div>
                        </div>
                    </div>

                    {/* Right — latency cards + selected detail */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                            PoP Latencies
                        </div>
                        <div className="etl-node-cards" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                            {EDGE_NODES.map(node => {
                                const isSel = node.id === selectedNode;
                                return (
                                    <div key={node.id} style={{
                                        padding: '0.55rem 0.75rem', borderRadius: '7px',
                                        border: `1px solid ${isSel ? '#2563eb' : 'var(--border-color)'}`,
                                        background: isSel ? '#2563eb0e' : 'var(--step-idle-bg)',
                                        transition: 'all 0.3s ease',
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isSel ? '#2563eb' : 'var(--text-primary)' }}>
                                                {node.label}
                                            </span>
                                            {isSel && <span style={{ fontSize: '0.6rem', color: '#2563eb', fontWeight: 700 }}>▶</span>}
                                        </div>
                                        <div style={{ fontSize: '0.95rem', fontWeight: 800, color: isSel ? '#2563eb' : 'var(--text-muted)', fontFamily: 'var(--font-display)', marginTop: '0.1rem' }}>
                                            {BASE_LATENCIES[node.id]}ms
                                        </div>
                                        <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{node.region}</div>
                                    </div>
                                );
                            })}
                        </div>

                        {selectedNode && (() => {
                            const node = EDGE_NODES.find(n => n.id === selectedNode)!;
                            return (
                                <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #2563eb33', background: '#2563eb08', animation: 'fadeUp 0.3s ease' }}>
                                    <div style={{ fontWeight: 700, color: '#2563eb', fontSize: '0.88rem', marginBottom: '0.25rem' }}>
                                        Routed → {node.label} ({node.id.toUpperCase()})
                                    </div>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', lineHeight: 1.6 }}>
                                        p50 {BASE_LATENCIES[node.id]}ms · p99 {BASE_LATENCIES[node.id] + 18}ms<br />
                                        TLS 1.3 · HTTP/3 QUIC · Zero origin round-trip
                                    </div>
                                </div>
                            );
                        })()}

                        {!selectedNode && (
                            <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--step-idle-bg)', color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center' }}>
                                ← Click anywhere on the map to route a request
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════════════════════ */}
            {/* SCENARIO 3 — Cost Calculator + Architecture */}
            {/* ══════════════════════════════════════════════════════════════ */}
            {activeScenario === 'cost' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>

                    {/* Sliders + cost output */}
                    <div className="etl-two-col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        {/* Sliders */}
                        <div style={{ padding: '1.25rem', borderRadius: '10px', background: 'var(--card-inset-bg)', border: '1px solid var(--card-inset-border)' }}>
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                                Workload Parameters
                            </div>

                            {/* Ingestion */}
                            <div style={{ marginBottom: '1.25rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Daily ingestion volume</span>
                                    <span style={{ fontWeight: 700, color: 'var(--accent-purple)' }}>{ingestGB} GB/day</span>
                                </div>
                                <input type="range" min={1} max={100} value={ingestGB} onChange={e => setIngestGB(+e.target.value)}
                                    style={{ width: '100%', accentColor: 'var(--accent-purple)', cursor: 'pointer' }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    <span>1 GB</span><span>100 GB</span>
                                </div>
                            </div>

                            {/* Query RPS */}
                            <div style={{ marginBottom: '1.25rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Query throughput</span>
                                    <span style={{ fontWeight: 700, color: 'var(--accent-purple)' }}>{queryRps} req/s</span>
                                </div>
                                <input type="range" min={1} max={500} value={queryRps} onChange={e => setQueryRps(+e.target.value)}
                                    style={{ width: '100%', accentColor: 'var(--accent-purple)', cursor: 'pointer' }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    <span>1 req/s</span><span>500 req/s</span>
                                </div>
                            </div>

                            {/* Model size */}
                            <div>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Model size</div>
                                <div style={{ display: 'flex', gap: '0.4rem' }}>
                                    {Object.entries(MODEL_COSTS).map(([k, v]) => (
                                        <button key={k} onClick={() => setModelKey(k)}
                                            style={{
                                                flex: 1, padding: '0.45rem',
                                                border: `1.5px solid ${modelKey === k ? 'var(--accent-purple)' : 'var(--border-color)'}`,
                                                background: modelKey === k ? 'var(--accent-purple)14' : 'transparent',
                                                color: modelKey === k ? 'var(--accent-purple)' : 'var(--text-secondary)',
                                                borderRadius: '6px', cursor: 'pointer',
                                                fontSize: '0.78rem', fontWeight: modelKey === k ? 700 : 400,
                                                transition: 'all 180ms ease',
                                            }}>
                                            {v.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Cost output */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ padding: '1.1rem 1.25rem', borderRadius: '10px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.06)' }}>
                                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#dc2626', marginBottom: '0.4rem' }}>
                                    Legacy Cloud Cluster — Always-on VMs
                                </div>
                                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#dc2626', fontFamily: 'var(--font-display)', lineHeight: 1 }}>
                                    ${costs.legacy.toLocaleString()}<span style={{ fontSize: '1rem', fontWeight: 500 }}>/mo</span>
                                </div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                                    Reserved instances + data transfer + storage
                                </div>
                            </div>

                            <div style={{ padding: '1.1rem 1.25rem', borderRadius: '10px', border: '1px solid var(--accent-purple)', background: 'rgba(124,58,237,0.07)', position: 'relative', overflow: 'hidden' }}>
                                <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: 'var(--accent-purple)' }} />
                                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-purple)', marginBottom: '0.4rem' }}>
                                    Serverless Edge — Pay-per-request
                                </div>
                                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent-purple)', fontFamily: 'var(--font-display)', lineHeight: 1 }}>
                                    ${costs.edge.toLocaleString()}<span style={{ fontSize: '1rem', fontWeight: 500 }}>/mo</span>
                                </div>
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                                    CF Workers + Vectorize + R2 + Workers AI
                                </div>
                            </div>

                            <div style={{ padding: '0.85rem 1.25rem', borderRadius: '10px', border: '1px solid var(--accent-blue)', background: 'rgba(37,99,235,0.06)', textAlign: 'center' }}>
                                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-blue)', fontFamily: 'var(--font-display)' }}>
                                    {savingPct}% savings
                                </div>
                                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                    ${(costs.legacy - costs.edge).toLocaleString()}/mo saved · break-even at day 1
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Itemised breakdown */}
                    <div style={{ padding: '1.1rem 1.25rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--card-inset-bg)' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                            Cost Breakdown
                        </div>
                        <div className="etl-cost-breakdown" style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: '0.3rem 1.5rem', fontSize: '0.83rem', alignItems: 'center' }}>
                            {[
                                { line: 'Data ingestion & chunking', legacy: Math.round(ingestGB * 12 * MODEL_COSTS[modelKey].legacyMult), edge: Math.round(ingestGB * 1.8 * MODEL_COSTS[modelKey].edgeMult) },
                                { line: 'Embedding inference',        legacy: Math.round(ingestGB * 4.5 * MODEL_COSTS[modelKey].legacyMult), edge: Math.round(ingestGB * 0.6 * MODEL_COSTS[modelKey].edgeMult) },
                                { line: 'Vector store operations',    legacy: Math.round(queryRps * 1.2 * MODEL_COSTS[modelKey].legacyMult), edge: Math.round(queryRps * 0.18 * MODEL_COSTS[modelKey].edgeMult) },
                                { line: 'LLM inference',             legacy: Math.round(queryRps * 3.0 * MODEL_COSTS[modelKey].legacyMult), edge: Math.round(queryRps * 0.47 * MODEL_COSTS[modelKey].edgeMult) },
                                { line: 'Data transfer & storage',   legacy: 180, edge: 22 },
                            ].map((row, i) => (
                                <React.Fragment key={i}>
                                    <span style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem' }}>{row.line}</span>
                                    <span style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem', textAlign: 'right', fontSize: '0.75rem' }}>Legacy</span>
                                    <span style={{ color: '#dc2626', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem', textAlign: 'right' }}>${row.legacy}/mo</span>
                                    <span style={{ color: 'var(--accent-purple)', fontWeight: 600, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem', textAlign: 'right' }}>${row.edge}/mo</span>
                                </React.Fragment>
                            ))}
                        </div>
                    </div>

                    {/* Architecture diagram — 700×200 fixed pixel viewBox */}
                    <div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                            System Architecture
                        </div>
                        <div style={{ borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--card-inset-bg)', padding: '0.5rem' }}>
                            <svg viewBox="0 0 640 200" style={{ width: '100%', display: 'block' }}>
                                {/* Edges first */}
                                {ARCH_EDGES.map((edge, i) => {
                                    const from = ARCH_NODES.find(n => n.id === edge.from)!;
                                    const to   = ARCH_NODES.find(n => n.id === edge.to)!;
                                    const isHl = highlightArch === edge.from || highlightArch === edge.to;
                                    const mx = (from.x + to.x) / 2;
                                    const my = (from.y + to.y) / 2 - 14;
                                    return (
                                        <g key={i}>
                                            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                                                stroke={isHl ? from.color : '#00000018'}
                                                strokeWidth={isHl ? 1.5 : 1}
                                                strokeDasharray={isHl ? '' : '3,3'}
                                                style={{ transition: 'all 0.3s ease' }} />
                                            <text x={mx} y={my} textAnchor="middle"
                                                fill={isHl ? from.color : '#8a8a8a'}
                                                fontSize={8} fontFamily="Inter, sans-serif"
                                                style={{ transition: 'fill 0.3s ease' }}>
                                                {edge.label}
                                            </text>
                                        </g>
                                    );
                                })}
                                {/* Nodes on top */}
                                {ARCH_NODES.map(n => (
                                    <g key={n.id}
                                        onMouseEnter={() => setHighlightArch(n.id)}
                                        onMouseLeave={() => setHighlightArch(null)}
                                        style={{ cursor: 'pointer' }}>
                                        <NodeBox n={n} highlight={highlightArch === n.id} />
                                    </g>
                                ))}
                            </svg>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.6rem' }}>
                            {ARCH_NODES.map(n => (
                                <div key={n.id}
                                    onMouseEnter={() => setHighlightArch(n.id)}
                                    onMouseLeave={() => setHighlightArch(null)}
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.73rem', color: 'var(--text-muted)', cursor: 'default' }}>
                                    <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: n.color, flexShrink: 0, display: 'inline-block' }} />
                                    {n.label}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; } 50% { opacity: 0; }
        }
        @keyframes dash {
          from { stroke-dashoffset: 20; }
          to   { stroke-dashoffset: 0; }
        }
      `}</style>
        </div>
    );
}
