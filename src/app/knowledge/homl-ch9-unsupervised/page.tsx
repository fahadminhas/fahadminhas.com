'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function Ch9Unsupervised() {
    const { audience } = useAudience();
    const accentColor = '#10b981';

    const kmeansSteps = [
        { step: '1', title: 'Initialise centroids', detail: 'Place K centroids randomly in the feature space. K-Means++ chooses initial centroids spread apart — faster convergence, better results.' },
        { step: '2', title: 'Assign clusters', detail: 'Each instance is assigned to the nearest centroid (Euclidean distance). This is the "E-step."' },
        { step: '3', title: 'Update centroids', detail: 'Each centroid moves to the mean of all instances assigned to it. This is the "M-step."' },
        { step: '4', title: 'Repeat until convergence', detail: 'Alternate assignment and update until centroids stop moving. Guaranteed to converge but may find a local minimum — run multiple times (n_init=10).' },
    ];

    const clusteringComparison = [
        {
            name: 'K-Means',
            type: 'Centroid-based',
            strengths: 'Fast O(m·n·K·i), scalable, simple',
            weaknesses: 'Assumes spherical clusters; needs K upfront; sensitive to outliers',
            params: 'K (n_clusters), n_init',
        },
        {
            name: 'DBSCAN',
            type: 'Density-based',
            strengths: 'Finds arbitrary shapes; detects outliers as noise; no K needed',
            weaknesses: 'Struggles with varying density; ε and min_samples to tune',
            params: 'ε (eps), min_samples',
        },
        {
            name: 'Gaussian Mixture Models (GMM)',
            type: 'Probabilistic',
            strengths: 'Soft assignments; models elliptical clusters; AIC/BIC for model selection',
            weaknesses: 'EM convergence not guaranteed global; slow on large m',
            params: 'n_components, covariance_type',
        },
        {
            name: 'Agglomerative HC',
            type: 'Hierarchical',
            strengths: 'No K needed upfront; dendrogram shows hierarchy; any linkage metric',
            weaknesses: 'O(m²·log m); can\'t update incrementally',
            params: 'n_clusters, linkage (ward/complete/average)',
        },
    ];

    const gmmCovariances = [
        { type: 'full', desc: 'Each component has its own unconstrained covariance matrix. Most flexible; can model any ellipse.', params: 'K·n²/2 params' },
        { type: 'tied', desc: 'All components share the same covariance matrix. Good when clusters have similar shape.', params: 'n²/2 params' },
        { type: 'diag', desc: 'Diagonal covariance: features independent within each component. Faster, less expressive.', params: 'K·n params' },
        { type: 'spherical', desc: 'Single variance per component: circular Gaussians. Equivalent to K-Means with soft assignments.', params: 'K params' },
    ];

    const dbscanConcepts = [
        { term: 'Core point', def: 'Has ≥ min_samples instances within radius ε (including itself). Anchor of a cluster.' },
        { term: 'Border point', def: 'Within ε of a core point, but has < min_samples neighbours. Belongs to the cluster, not its core.' },
        { term: 'Noise point', def: 'Not a core point and not within ε of any core point. Labelled −1 (outlier). DBSCAN\'s built-in anomaly detection.' },
        { term: 'Directly density-reachable', def: 'Point B is DR from core A if B is within ε of A.' },
        { term: 'Density-connected', def: 'A and B are DC if there is a chain of DR points linking them — this defines the cluster.' },
    ];

    const mentalModels = [
        { num: '01', title: 'Unsupervised = find structure without labels', body: 'K-Means, DBSCAN, and GMMs all discover groupings from the data itself. They answer "are there natural groups?" before you know what to label them.' },
        { num: '02', title: 'K-Means inertia is a proxy, not the goal', body: 'Inertia (sum of squared distances to centroids) always decreases with more clusters. Use the elbow method or silhouette score — not raw inertia — to choose K.' },
        { num: '03', title: 'DBSCAN finds what K-Means can\'t', body: 'K-Means forces spherical, equal-sized clusters. DBSCAN finds crescent shapes, interlocking rings, blobs of any density. If your data\'s cluster shapes are non-convex, try DBSCAN first.' },
        { num: '04', title: 'GMMs are K-Means with uncertainty', body: 'GMM gives each instance a soft probability of belonging to each cluster. This is more realistic than hard assignment. A GMM with spherical covariance and hard assignments is numerically equivalent to K-Means.' },
        { num: '05', title: 'AIC/BIC are free model selection tools for GMMs', body: 'AIC = 2k − 2ln(L̂); BIC = k·ln(m) − 2ln(L̂). Both penalise complexity. The K that minimises BIC is usually the best number of components. BIC penalises more strongly on large m.' },
        { num: '06', title: 'Anomaly detection = low-density region', body: 'In a GMM, instances with very low log-probability are outliers — they don\'t fit any component well. DBSCAN labels them as noise directly. Both are principled anomaly detectors.' },
        { num: '07', title: 'Semi-supervised learning leverages clustering', body: 'Label a handful of instances per cluster (most representative = closest to centroid), then propagate labels to the whole cluster. Often achieves 90%+ of fully supervised accuracy with 1% of the labels.' },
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

                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
                        <span style={{ background: `${accentColor}20`, color: accentColor, padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, border: `1px solid ${accentColor}40` }}>
                            HOML · Ch.9
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>April 2026</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>·</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>14 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Unsupervised Learning: K-Means, DBSCAN & Gaussian Mixture Models
                    </h1>

                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Most ML is supervised — you train on labelled examples. But labels are expensive, and sometimes the data itself hasn't told you how many groups there are. Unsupervised learning finds structure without labels. K-Means groups points into K clusters by finding centroids. DBSCAN finds clusters of any shape by looking at density. Gaussian Mixture Models treat each cluster as a blurry probability distribution, giving every point a chance of belonging to multiple groups. Chapter 9 also shows how these techniques power anomaly detection and semi-supervised learning.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Chapter 9 covers K-Means (Lloyd's algorithm, K-Means++, inertia, silhouette scores, mini-batch K-Means), DBSCAN (core/border/noise, density-reachability, arbitrary shapes, outlier detection), Gaussian Mixture Models (EM algorithm, covariance types, AIC/BIC for model selection), hierarchical clustering, and applications: image segmentation, semi-supervised learning, anomaly detection.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                K-Means: O(m·n·K·i) Lloyd; init='k-means++' (D²-sampling); inertia_ = Σ min_k ‖xᵢ−μₖ‖². Silhouette: (b−a)/max(a,b). DBSCAN: O(m²) naive, O(m·log m) with k-d tree; labels_=-1 for noise. GMM: EM; covariance_type in [full, tied, diag, spherical]; score() = log-likelihood; AIC/BIC for K selection. sklearn: KMeans, DBSCAN, GaussianMixture, AgglomerativeClustering.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. K-Means */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            K-Means Clustering
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                K-Means works like sorting mail into K piles. Start by dropping K "centroid" markers randomly. Each letter goes to its nearest marker. Then each marker moves to the average position of its pile. Repeat until nothing moves. Simple and fast — but it requires you to choose K in advance and assumes clusters are roughly round.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                K-Means minimises inertia: Σᵢ min_k ‖xᵢ − μₖ‖². The algorithm alternates between assignment (each instance → nearest centroid) and update (centroids → mean of assigned instances) — this is Lloyd's algorithm. Convergence is guaranteed but to a local minimum. K-Means++ initialises centroids with D²-weighted sampling for dramatically better results.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            {kmeansSteps.map((s) => (
                                <div key={s.step} className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', borderColor: `${accentColor}22` }}>
                                    <span style={{ fontFamily: 'var(--font-display)', color: accentColor, fontSize: '0.85rem', fontWeight: 700, minWidth: '1.5rem', paddingTop: '0.1rem' }}>{s.step}</span>
                                    <div>
                                        <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.2rem' }}>{s.title}</strong>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{s.detail}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Choosing K */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.4rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Choosing K</p>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                <strong>Elbow method:</strong> plot inertia vs K; look for the "elbow" where improvement plateaus. <strong>Silhouette score:</strong> (b−a)/max(a,b) where a=mean intra-cluster distance, b=mean nearest-cluster distance. Range [−1, 1]; higher is better. <strong>Domain knowledge:</strong> often the best guide — how many natural groups does the problem have?
                            </p>
                        </div>

                        {/* 2. DBSCAN */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            DBSCAN: Density-Based Clustering
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                DBSCAN sees clusters as dense regions separated by empty space. A "core point" is any instance with at least min_samples neighbours within radius ε. Core points recruit their neighbours, who recruit theirs, forming a cluster of any shape. Points that are near a cluster but not dense enough themselves are "border points." Points with no dense neighbours at all are outliers — DBSCAN labels these as noise automatically.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                DBSCAN defines clusters as maximal sets of density-connected points. Its main advantages: no K required, handles arbitrary shapes, built-in outlier detection (label −1). Key limitation: it struggles when clusters have very different densities. HDBSCAN (Hierarchical DBSCAN) handles varying density by finding stable clusters at multiple ε levels.
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
                            {dbscanConcepts.map((c) => (
                                <div key={c.term} className="glass-panel" style={{ borderColor: `${accentColor}22` }}>
                                    <strong style={{ color: accentColor, display: 'block', marginBottom: '0.3rem', fontSize: '0.9rem' }}>{c.term}</strong>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem', lineHeight: 1.5 }}>{c.def}</p>
                                </div>
                            ))}
                        </div>

                        {/* 3. Gaussian Mixture Models */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Gaussian Mixture Models (GMM)
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                A GMM models the data as a blend of K Gaussian (bell-curve) distributions. Instead of asking "which cluster do you belong to?" it asks "what's your probability of belonging to each cluster?" Each point has soft membership across all K components. This is more realistic for messy real-world data where boundaries aren't crisp. The training algorithm (EM) alternates between computing probabilities and updating the Gaussians — like a more sophisticated version of K-Means.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                A GMM defines p(x) = Σₖ φₖ·N(x; μₖ, Σₖ) where φₖ are mixing weights. The EM algorithm: E-step computes posterior responsibilities rᵢₖ = p(zᵢ=k|xᵢ); M-step updates φₖ, μₖ, Σₖ to maximise expected log-likelihood. Convergence to a local maximum. The covariance type controls cluster shape. Use BIC to select K — minimise BIC(K) = k·ln(m) − 2ln(L̂).
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
                            {gmmCovariances.map((c) => (
                                <div key={c.type} className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', borderColor: `${accentColor}22` }}>
                                    <span style={{ fontFamily: 'monospace', color: accentColor, fontSize: '0.85rem', fontWeight: 700, minWidth: '5rem', paddingTop: '0.1rem' }}>{c.type}</span>
                                    <div>
                                        <p style={{ margin: '0 0 0.25rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>{c.desc}</p>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>Parameters: {c.params}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 4. Algorithm Comparison */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Choosing a Clustering Algorithm
                        </h2>

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
                            {clusteringComparison.map((c) => (
                                <div key={c.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>{c.name}</h3>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 600 }}>{c.type}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: accentColor }}>✓</strong> {c.strengths}</p>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: '#ef4444' }}>✗</strong> {c.weaknesses}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Key params:</strong> {c.params}</p>
                                </div>
                            ))}
                        </div>

                        {/* Mental Models */}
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
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the HOML series.</strong> These notes distil <em>Hands-On Machine Learning with Scikit-Learn, Keras &amp; TensorFlow</em> (3rd ed.) by Aurélien Géron. Chapter 9 closes Part I of the book — the classical ML toolkit. Chapter 10 opens Part II with neural networks and deep learning.
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/homl-ch8-dimensionality-reduction" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Previous</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.8 Dimensionality Reduction</p>
                                </div>
                            </Link>
                            <Link href="/knowledge/homl-ch10-neural-networks" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'right' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Next →</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.10 Neural Networks</p>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
