'use client';

import React, { useState, useEffect, useRef } from 'react';

/* ─────────────────────────────────────────────────────────────────────────────
   LiveMetrics — animated ticker bar showing simulated platform-wide stats
   Appears as a thin strip between the hero and the Mission & Impact section.
───────────────────────────────────────────────────────────────────────────── */

type Metric = {
    key: string;
    label: string;
    value: number;
    unit: string;
    delta: number; // per tick
    decimals: number;
    color: string;
    icon: string;
};

const BASE_METRICS: Metric[] = [
    { key: 'latency',   label: 'Avg Response',      value: 28,    unit: 'ms',      delta: 0,  decimals: 0, color: '#10b981', icon: '⚡' },
    { key: 'p99',       label: 'p99 Latency',        value: 47,    unit: 'ms',      delta: 0,  decimals: 0, color: '#2563eb', icon: '📊' },
    { key: 'uptime',    label: 'Uptime SLA',          value: 99.97, unit: '%',       delta: 0,  decimals: 2, color: '#10b981', icon: '🟢' },
    { key: 'nodes',     label: 'Edge PoPs',           value: 310,   unit: '',        delta: 0,  decimals: 0, color: '#f97316', icon: '🌐' },
    { key: 'coldstart', label: 'Cold Start',          value: 5,     unit: 'ms',      delta: 0,  decimals: 0, color: '#2563eb', icon: '🚀' },
    { key: 'costper1k', label: 'Cost / 1K Queries',   value: 0.004, unit: ' USD',    delta: 0,  decimals: 3, color: '#7c3aed', icon: '💡' },
    { key: 'saving',    label: 'vs. Cloud (est.)',     value: 81,    unit: '% less',  delta: 0,  decimals: 0, color: '#10b981', icon: '📉' },
    { key: 'models',    label: 'Model Tiers',          value: 3,     unit: '',        delta: 0,  decimals: 0, color: '#f97316', icon: '🧠' },
];

function formatValue(v: number, decimals: number, unit: string): string {
    if (decimals > 0) return v.toFixed(decimals) + unit;
    if (v >= 1_000_000) return (v / 1_000_000).toFixed(2) + 'M' + unit;
    if (v >= 1_000) return (v / 1_000).toFixed(1) + 'K' + unit;
    return v.toFixed(0) + unit;
}

export default function LiveMetrics() {
    const [metrics, setMetrics] = useState<Metric[]>(BASE_METRICS);
    const [flash, setFlash] = useState<string | null>(null);
    const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        tickRef.current = setInterval(() => {
            setMetrics(prev => prev.map(m => {
                if (m.delta === 0) return m;
                // Randomly skip some ticks for natural feel
                if (Math.random() > 0.6) return m;
                const bump = Math.floor(m.delta * (0.5 + Math.random()));
                return { ...m, value: m.value + bump };
            }));

            // Flash a random metric
            const flashable = BASE_METRICS.filter(m => m.delta > 0).map(m => m.key);
            setFlash(flashable[Math.floor(Math.random() * flashable.length)]);
            setTimeout(() => setFlash(null), 400);
        }, 1800);

        return () => { if (tickRef.current) clearInterval(tickRef.current); };
    }, []);

    return (
        <div style={{
            borderTop: '1px solid var(--border-color)',
            borderBottom: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
            overflow: 'hidden',
            position: 'relative',
        }}>
            {/* Live pulse dot */}
            <div style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: '#10b981',
                zIndex: 2,
                background: 'var(--bg-secondary)',
                paddingRight: '0.5rem',
                whiteSpace: 'nowrap',
            }}>
                <span style={{
                    width: '7px', height: '7px', borderRadius: '50%',
                    background: '#10b981',
                    boxShadow: '0 0 0 0 #10b981',
                    animation: 'pulse-ring 1.8s ease-out infinite',
                    display: 'inline-block',
                }} />
                Live
            </div>

            {/* Scrolling ticker */}
            <div style={{
                display: 'flex',
                gap: 0,
                paddingLeft: '4.5rem',
                animation: 'ticker-scroll 40s linear infinite',
                width: 'max-content',
            }}>
                {/* Duplicate metrics for seamless loop */}
                {[...metrics, ...metrics].map((m, idx) => (
                    <div key={`${m.key}-${idx}`} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.55rem 1.5rem',
                        borderRight: '1px solid var(--border-color)',
                        whiteSpace: 'nowrap',
                        transition: 'background 300ms ease',
                        background: flash === m.key && idx < metrics.length ? m.color + '12' : 'transparent',
                    }}>
                        <span style={{ fontSize: '0.82rem' }}>{m.icon}</span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {m.label}
                        </span>
                        <span style={{
                            fontSize: '0.88rem',
                            fontWeight: 800,
                            color: flash === m.key && idx < metrics.length ? m.color : 'var(--text-primary)',
                            fontFamily: 'monospace',
                            transition: 'color 300ms ease',
                            minWidth: '60px',
                        }}>
                            {formatValue(m.value, m.decimals, m.unit)}
                        </span>
                        {m.delta > 0 && (
                            <span style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: 700 }}>↑</span>
                        )}
                    </div>
                ))}
            </div>

            <style>{`
                @keyframes ticker-scroll {
                    0%   { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes pulse-ring {
                    0%   { box-shadow: 0 0 0 0 rgba(16,185,129,0.5); }
                    70%  { box-shadow: 0 0 0 6px rgba(16,185,129,0); }
                    100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); }
                }
            `}</style>
        </div>
    );
}
