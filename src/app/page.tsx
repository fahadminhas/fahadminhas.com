'use client';

import React, { useState } from 'react';
import CivicRAG from '@/components/CivicRAG';
import ETLVisualizer from '@/components/ETLVisualizer';
import LocalTutor from '@/components/LocalTutor';
import LiveMetrics from '@/components/LiveMetrics';
import { useAudience } from '@/components/AudienceContext';

const heroContent = {
  Layman: {
    tag: 'Making AI Work For Everyone',
    headline: 'AI That Serves the Public, Not Just Corporations',
    description: 'Imagine a world where any citizen can ask their government a question and get an instant, clear answer powered by AI—without their data ever leaving their city. That\'s what this platform is building.',
  },
  Reviewer: {
    tag: 'AI Infrastructure Platform',
    headline: 'Advancing Accessible AI Infrastructure',
    description: 'Engineering serverless edge-compute and browser-native ML systems to construct scalable, transparent, and private AI infrastructure for U.S. public sector, enterprise, and education sectors.',
  },
  Engineer: {
    tag: 'Edge-Native AI Architecture',
    headline: 'Zero-Latency AI at the Network Boundary',
    description: 'Deploying quantized LLMs via WebAssembly, vectorized retrieval on Cloudflare Vectorize, and streaming SSE inference through Pages Functions—purpose-built for sub-50ms p99 latency at global scale.',
  },
};

const pillarDescriptions = {
  publicSector: {
    Layman: 'Ask government documents any question and get a plain-English answer in seconds—no expertise needed.',
    Reviewer: 'Lowering the barrier to civic data through transparent, instant-access Retrieval-Augmented Generation interfaces.',
    Engineer: 'Edge-deployed RAG pipeline: bge-base-en-v1.5 embeddings → Cloudflare Vectorize k-NN search → llama-3-8b streaming inference.',
  },
  enterprise: {
    Layman: 'Companies can cut their AI bills by 80% by switching from expensive cloud servers to smarter edge computing.',
    Reviewer: 'Reducing foundational AI operational costs by 81% through deterministic serverless resource architecture.',
    Engineer: 'Serverless ETL orchestration with dynamic node-scaling: O(1) per-request cost model vs. O(n) reserved-instance baseline.',
  },
  education: {
    Layman: 'An AI study partner that re-explains complex academic texts at your level, answers questions grounded in your readings, and generates graduate-quality study guides—your text never leaves the device.',
    Reviewer: 'Adaptive learning tools calibrated for university through doctoral study: text clarification at three cognitive levels, citation-grounded concept Q&A, and structured study guide generation with seminal paper recommendations.',
    Engineer: 'Edge-local inference pipeline: lightweight LLM processes pasted source text client-side, keyword-indexed sentence retrieval for grounded Q&A, and streamed study guide generation with zero data egress.',
  },
};

type PillarKey = 'publicSector' | 'enterprise' | 'education';

const pillarConfig: { key: PillarKey; label: string; accentColor: string; accentGlow: string; sectionId: string }[] = [
  { key: 'publicSector',  label: 'Public Sector',         accentColor: 'var(--accent-blue)',   accentGlow: 'var(--accent-blue-glow)',        sectionId: 'pillar-public'     },
  { key: 'enterprise',   label: 'Enterprise Innovation',  accentColor: 'var(--accent-purple)', accentGlow: 'rgba(139,92,246,0.2)',           sectionId: 'pillar-enterprise' },
  { key: 'education',    label: 'EduEdge Learning',       accentColor: 'var(--accent-red)',    accentGlow: 'rgba(239,68,68,0.15)',           sectionId: 'pillar-education'  },
];

export default function Home() {
  const { audience } = useAudience();
  const hero = heroContent[audience];
  const pillars = pillarDescriptions;
  const [activePillar, setActivePillar] = useState<PillarKey>('publicSector');

  function scrollToPillar(sectionId: string, key: PillarKey) {
    setActivePillar(key);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        paddingTop: '5rem',
        paddingBottom: '3rem',
      }}>
        {/* Background blobs — decorative, clipped */}
        <div style={{
          position: 'absolute', top: '20%', right: '-10%',
          width: '50vw', height: '50vw', maxWidth: '600px', maxHeight: '600px',
          background: 'radial-gradient(circle, var(--accent-blue-glow) 0%, transparent 70%)',
          filter: 'blur(60px)', zIndex: 0, opacity: 0.5, pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-10%', left: '-5%',
          width: '45vw', height: '45vw', maxWidth: '500px', maxHeight: '500px',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%)',
          filter: 'blur(60px)', zIndex: 0, pointerEvents: 'none',
        }} />

        <div className="container" style={{ zIndex: 1, position: 'relative' }}>
          <div style={{ maxWidth: '800px' }}>
            <span style={{
              display: 'inline-block',
              fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.08em',
              textTransform: 'uppercase', color: 'var(--accent-blue)',
              marginBottom: '1.5rem',
            }}>
              {hero.tag}
            </span>
            {/* .hero-headline provides responsive font size via CSS */}
            <h1 className="hero-headline" style={{ fontSize: '4.5rem', marginBottom: '1.5rem', letterSpacing: '-0.03em' }}>
              <span className="gradient-text-accent">{hero.headline.split(' ')[0]}</span>{' '}
              {hero.headline.slice(hero.headline.indexOf(' ') + 1)}
            </h1>
            <p className="hero-body" style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '2.5rem', maxWidth: '650px' }}>
              {hero.description}
            </p>
            {/* .mobile-stack makes buttons column on mobile */}
            <div className="mobile-stack" style={{ display: 'flex', gap: '1rem' }}>
              <a href="#infrastructure" className="btn btn-primary">Explore Platform</a>
              <a href="/infrastructure" className="btn btn-outline">View Architecture</a>
            </div>
          </div>
        </div>
      </section>

      {/* Live Metrics ticker */}
      <LiveMetrics />

      {/* Impact Section */}
      <section id="impact" className="section" style={{ background: 'var(--bg-secondary)' }}>
        <div className="container">
          <h2 className="section-heading" style={{ fontSize: '2.5rem', marginBottom: '1rem', textAlign: 'center' }}>
            Mission & Impact
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto 4rem auto' }}>
            Empowering graduate learners through EduEdge, driving Enterprise AI Innovation, and building transparent Public Sector Knowledge Systems — all through zero-latency edge deployments.
          </p>

          {/* Clickable pillar cards — scroll to their showcase on click */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
            {pillarConfig.map(({ key, label, accentColor, accentGlow, sectionId }) => {
              const isActive = activePillar === key;
              return (
                <button
                  key={key}
                  onClick={() => scrollToPillar(sectionId, key)}
                  className="glass-panel"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    border: isActive ? `1px solid ${accentColor}` : '1px solid var(--glass-border)',
                    boxShadow: isActive ? `0 0 24px ${accentGlow}` : 'none',
                    transform: isActive ? 'translateY(-4px)' : 'translateY(0)',
                    transition: 'all 250ms ease',
                    background: isActive ? `color-mix(in srgb, ${accentGlow} 20%, var(--glass-bg))` : 'var(--glass-bg)',
                    outline: 'none',
                    fontFamily: 'inherit',
                    width: '100%',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {/* top accent stripe */}
                  <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
                    background: isActive ? accentColor : 'transparent',
                    transition: 'background 250ms ease',
                  }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <h3 className="sub-heading" style={{ fontSize: '1.4rem', color: isActive ? accentColor : 'var(--text-primary)', transition: 'color 250ms ease' }}>
                      {label}
                    </h3>
                    <span style={{
                      fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
                      color: isActive ? accentColor : 'var(--text-muted)',
                      border: `1px solid ${isActive ? accentColor : 'var(--border-color)'}`,
                      borderRadius: '999px', padding: '0.2rem 0.55rem',
                      transition: 'all 250ms ease', whiteSpace: 'nowrap',
                    }}>
                      {isActive ? 'Viewing ↓' : 'Jump to ↓'}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', lineHeight: 1.65, margin: 0 }}>
                    {pillars[key][audience]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Infrastructure Showcase Section */}
      <section id="infrastructure" className="section">
        <div className="container">
          <div id="pillar-public" style={{ marginBottom: '5rem', scrollMarginTop: '80px' }}>
            <span style={{ color: 'var(--accent-blue)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>Pillar I Showcase</span>
            <h2 className="section-heading" style={{ fontSize: '3rem', marginBottom: '1rem' }}>Public Sector Knowledge</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', fontSize: '1.05rem' }}>
              {pillars.publicSector[audience]}
            </p>
            <CivicRAG />
          </div>

          <div id="pillar-enterprise" style={{ marginBottom: '5rem', scrollMarginTop: '80px' }}>
            <span style={{ color: 'var(--accent-purple)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>Pillar II Showcase</span>
            <h2 className="section-heading" style={{ fontSize: '3rem', marginBottom: '1rem' }}>Enterprise AI Innovation</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', fontSize: '1.05rem' }}>
              {pillars.enterprise[audience]}
            </p>
            <ETLVisualizer />
          </div>

          <div id="pillar-education" style={{ marginBottom: '3rem', scrollMarginTop: '80px' }}>
            <span style={{ color: 'var(--accent-red)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>Pillar III Showcase</span>
            <h2 className="section-heading" style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
              EduEdge
              <span style={{ fontSize: '1.2rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: '0.75rem' }}>Adaptive Learning Sandbox</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', fontSize: '1.05rem', marginBottom: '0.25rem' }}>
              {pillars.education[audience]}
            </p>
            <LocalTutor />
          </div>
        </div>
      </section>
    </div>
  );
}
