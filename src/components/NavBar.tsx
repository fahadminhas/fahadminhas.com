'use client';

import React, { useState } from 'react';
import Link from 'next/link';

const links = [
    { href: '/#impact', label: 'Impact' },
    { href: '/use-cases', label: 'Use Cases' },
    { href: '/infrastructure', label: 'Infrastructure' },
    { href: '/knowledge', label: 'Knowledge Hub' },
    { href: '/playground', label: 'Playground' },
];

export default function NavBar() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav style={{
            position: 'fixed',
            top: 0,
            width: '100%',
            background: 'var(--nav-bg)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            borderBottom: '1px solid var(--glass-border)',
            zIndex: 100,
        }}>
            {/* ── Main bar ── */}
            <div className="container" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 1.5rem',
            }}>
                {/* Logo */}
                <Link href="/" style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', textDecoration: 'none' }}>
                    <span style={{ color: 'var(--accent-blue)' }}>AI</span>.FM
                </Link>

                {/* Desktop links — hidden on mobile via .nav-links CSS class */}
                <div className="nav-links" style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', fontWeight: 500 }}>
                    {links.map(l => (
                        <Link key={l.href} href={l.href}>{l.label}</Link>
                    ))}
                </div>

                {/* Hamburger — hidden on desktop, shown on mobile via .nav-hamburger CSS class */}
                <button
                    className="nav-hamburger"
                    onClick={() => setMenuOpen(o => !o)}
                    aria-label="Toggle menu"
                    style={{
                        display: 'none',
                        flexDirection: 'column',
                        gap: '5px',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '6px',
                    }}
                >
                    {[0, 1, 2].map(i => (
                        <span key={i} style={{
                            display: 'block',
                            width: '22px',
                            height: '2px',
                            background: 'var(--text-primary)',
                            borderRadius: '2px',
                            transition: 'all 200ms ease',
                            transformOrigin: 'center',
                            transform: menuOpen
                                ? i === 0 ? 'translateY(7px) rotate(45deg)'
                                    : i === 1 ? 'scaleX(0)'
                                        : 'translateY(-7px) rotate(-45deg)'
                                : 'none',
                        }} />
                    ))}
                </button>
            </div>

            {/* ── Mobile dropdown ── */}
            {menuOpen && (
                <div style={{
                    borderTop: '1px solid var(--glass-border)',
                    background: 'var(--nav-bg)',
                    display: 'flex',
                    flexDirection: 'column',
                }}>
                    {links.map(l => (
                        <Link
                            key={l.href}
                            href={l.href}
                            onClick={() => setMenuOpen(false)}
                            style={{
                                padding: '0.9rem 1.5rem',
                                fontSize: '1rem',
                                fontWeight: 500,
                                borderBottom: '1px solid var(--glass-border)',
                                textDecoration: 'none',
                            }}
                        >
                            {l.label}
                        </Link>
                    ))}
                </div>
            )}
        </nav>
    );
}
