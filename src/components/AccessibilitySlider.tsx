'use client';

import React, { useEffect } from 'react';
import { useAudience, type Audience } from '@/components/AudienceContext';

export default function AccessibilitySlider() {
    const { audience, setAudience } = useAudience();
    const audiences: Audience[] = ['Layman', 'Reviewer', 'Engineer'];

    const labels: Record<Audience, string> = {
        Layman: '👤 Layman',
        Reviewer: '📋 Reviewer',
        Engineer: '⚙️ Engineer',
    };

    // Always enforce light mode — theme toggle removed
    useEffect(() => {
        document.documentElement.removeAttribute('data-theme');
        localStorage.removeItem('theme');
    }, []);

    return (
        // .floating-widget class handles mobile layout overrides
        <div className="floating-widget" style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            background: 'rgba(255, 255, 255, 0.92)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            padding: '0.9rem 1rem',
            borderRadius: '16px',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        }}>
            {/* ── Audience label ── */}
            <div className="widget-section-label" style={{
                fontSize: '0.72rem',
                fontWeight: 600,
                color: 'rgba(100,100,100,1)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
            }}>
                View Mode
            </div>

            {/* ── Audience switcher ── */}
            <div style={{
                display: 'flex',
                background: 'rgba(0, 0, 0, 0.06)',
                borderRadius: '8px',
                padding: '0.25rem',
                gap: '0.25rem',
            }}>
                {audiences.map((a) => (
                    <button
                        key={a}
                        onClick={() => setAudience(a)}
                        title={a}
                        style={{
                            padding: '0.5rem 0.75rem',
                            border: 'none',
                            background: audience === a ? 'var(--accent-blue)' : 'transparent',
                            color: audience === a ? '#fff' : 'rgba(100,100,100,1)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 500,
                            fontSize: '0.8rem',
                            transition: 'all 0.2s ease',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {labels[a]}
                    </button>
                ))}
            </div>
        </div>
    );
}
