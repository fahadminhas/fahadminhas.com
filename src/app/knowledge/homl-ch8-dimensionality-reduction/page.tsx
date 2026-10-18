'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function Ch8DimensionalityReduction() {
    const { audience } = useAudience();
    const accentColor = '#10b981';

    const pcaSteps = [
        { step: '1', title: 'Centre the data', detail: 'Subtract the mean from each feature so the data is centred at the origin.' },
        { step: '2', title: 'Compute covariance matrix', detail: 'C = (1/m) XᵀX — captures how features vary together.' },
        { step: '3', title: 'Singular Value Decomposition', detail: 'C = UΣVᵀ. Columns of V are the principal components (eigenvectors of C).' },
        { step: '4', title: 'Project onto top-d components', detail: 'X_reduced = X · W_d, where W_d = first d columns of V. Variance preserved = Σᵢ₌₁ᵈ λᵢ / Σλᵢ.' },
    ];

    const techniques = [
        {
            name: 'PCA',
            type: 'Linear',
            bestFor: 'General-purpose; preserves global variance',
            complexity: 'O(m·n²) + O(n³) for SVD',
            note: 'Default first choice. Supports incremental PCA for large datasets.',
        },
        {
            name: 'Kernel PCA (kPCA)',
            type: 'Non-linear',
            bestFor: 'Complex curved manifolds; Swiss Roll, moons',
            complexity: 'O(m²) – O(m³)',
            note: 'Uses kernel trick in feature space. RBF kernel common. Kernel selection via CV.',
        },
        {
            name: 'LLE (Locally Linear Embedding)',
            type: 'Non-linear (manifold)',
            bestFor: 'Unfolding twisted manifolds; neighbourhood-preserving',
            complexity: 'O(m·log m) neighbour search + O(m·d²)',
            note: 'Great at local structure; poor scaling to very large m or d.',
        },
        {
            name: 'Random Projections',
            type: 'Linear (random)',
            bestFor: 'Very high-dimensional data (text, images) with speed priority',
            complexity: 'O(m·n·d) — very fast',
            note: 'Johnson–Lindenstrauss lemma: distances approximately preserved.',
        },
        {
            name: 'UMAP / t-SNE',
            type: 'Non-linear (visualisation)',
            bestFor: 'Visualisation at d=2 or 3; cluster exploration',
            complexity: 'O(m·log m) – O(m²)',
            note: 'Not in sklearn by default; preserve local not global structure.',
        },
    ];

    const varianceRules = [
        { rule: 'Scree plot elbow', desc: 'Plot explained variance ratio per component; keep components up to the "elbow" where variance drops steeply.' },
        { rule: '95% explained variance', desc: 'n_components=0.95 in sklearn automatically finds the minimum d that preserves 95% of variance.' },
        { rule: 'Reconstruction error', desc: 'Compress then decompress; measure MSE between original and reconstruction. Use as an anomaly score.' },
        { rule: 'Task performance', desc: 'The best d is the one that maximises downstream model accuracy on a validation set — use cross-validation.' },
    ];

    const mentalModels = [
        { num: '01', title: 'Dimensions are axes of variation', body: 'PCA finds the directions in feature space along which the data varies the most. The first principal component captures more variance than any other direction; the second captures the most of what remains, and so on.' },
        { num: '02', title: 'The curse of dimensionality is real', body: 'In high dimensions, all points become roughly equidistant from each other. Distances lose meaning; density estimation fails; nearest-neighbour search slows down. Reducing dimensions before modelling often helps more than adding features.' },
        { num: '03', title: 'PCA is a rotation, not a distortion', body: 'PCA rotates the coordinate system to align axes with directions of maximum variance. Information is preserved — only the reference frame changes. Dropping low-variance components is the only lossy step.' },
        { num: '04', title: 'Kernel PCA = PCA in kernel space', body: 'A non-linearly separable manifold in the original space may become linearly separable in a high-dimensional kernel feature space. kPCA runs standard PCA in that space — without ever computing coordinates there explicitly.' },
        { num: '05', title: 'LLE unfolds manifolds locally', body: 'LLE assumes each point can be reconstructed as a linear combination of its k nearest neighbours. It finds a low-d embedding where those reconstruction weights are best preserved. Works beautifully on Swiss Roll; struggles with globally entangled structures.' },
        { num: '06', title: 'Dimensionality reduction is lossy — always', body: 'You discard information. The question is whether the discarded dimensions carry signal (bad) or noise (good). Inspect the reconstruction error and downstream model performance — don\'t blindly reduce.' },
        { num: '07', title: 'Use PCA as preprocessing, not as an end', body: 'PCA accelerates training and reduces overfitting by removing low-variance features that are often noise. But the best use is as a Pipeline step before your real estimator — tune the number of components as a hyperparameter.' },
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
                            HOML · Ch.8
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>April 2026</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>·</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>13 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Dimensionality Reduction: PCA, Manifolds & the Curse of Dimensions
                    </h1>

                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                High-dimensional data is like a 1000-piece puzzle: overwhelming and slow to work with. Dimensionality reduction compresses that puzzle into a 50-piece version that still captures the essential picture. Principal Component Analysis (PCA) finds the directions where the data varies most and keeps only those. Manifold learning techniques like LLE go further — they can "unfold" twisted, curved structures that PCA can't handle. The result: faster models, less overfitting, and visualisable data.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Chapter 8 covers the curse of dimensionality, PCA (via SVD), explained variance ratio and choosing d, Incremental/Randomised PCA, Kernel PCA with RBF/poly/sigmoid, Locally Linear Embedding, Random Projections (Johnson–Lindenstrauss), and UMAP/t-SNE for visualisation. Central theme: the manifold hypothesis — real-world high-d data lies near a lower-dimensional manifold.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                PCA: SVD on centred X → W_d = first d right-singular vectors; X_reduced = X·W_d. sklearn: PCA(n_components=0.95) auto-selects d. IncrementalPCA for out-of-core. RandomizedPCA O(m·d·log d). KernelPCA(kernel='rbf',γ=0.04). LLE: O(m·k·n) for k-NN, then constrained quadratic program O(m·d²). Random projections: GaussianRandomProjection(n_components='auto',eps=0.1) via JL lemma.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. Curse of Dimensionality */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            The Curse of Dimensionality
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Adding more features to your model sounds helpful — more information, right? But in high dimensions, something strange happens. The training data becomes incredibly sparse: the more dimensions you have, the more empty space exists between points. Nearest-neighbour algorithms struggle because every point is almost equally distant from every other. Training slows down, and models need exponentially more data to learn reliably.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                In d dimensions, a unit hypercube's volume is 1, but to capture 1% of the volume you need a hypercube with side length 0.01^(1/d) ≈ 0.63 when d=10000. Most of a high-dimensional space is near the boundary, not the interior. Distances concentrate: the ratio of max/min pairwise distances → 1 as d → ∞ — nearest-neighbour search becomes meaningless. The manifold hypothesis offers a way out: real data lives near a lower-dimensional manifold embedded in the high-d space.
                            </p>
                        )}

                        <div className="glass-panel" style={{ borderColor: '#f59e0b33', background: '#f59e0b08', marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.3rem', fontFamily: 'var(--font-display)', color: '#f59e0b', fontWeight: 600 }}>The Manifold Hypothesis</p>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                Most real-world high-dimensional data (images, audio, text) actually lies near a much lower-dimensional manifold. A face image has ~10⁶ pixels, but the "space of realistic faces" is far smaller — perhaps 50–100 dimensions of variation (pose, lighting, expression, identity). Dimensionality reduction finds and exploits this manifold structure.
                            </p>
                        </div>

                        {/* 2. PCA */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Principal Component Analysis (PCA)
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                PCA finds the directions in your data where the most variation occurs — these are the "principal components." If you have 100 features but most of the interesting differences between data points live along 5 directions, PCA lets you keep just those 5. The process: centre the data, find the axes of maximum variance via maths (SVD), then project the data onto the top few axes.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                PCA identifies the d orthogonal directions of maximum variance. It is equivalent to an eigendecomposition of the covariance matrix, but computed efficiently via SVD: X = UΣVᵀ. The principal components are columns of V; explained variance ratios are σᵢ²/Σσⱼ². Reconstruction: X̂ = X_reduced · W_dᵀ. Reconstruction error measures information lost.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
                            {pcaSteps.map((s) => (
                                <div key={s.step} className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', borderColor: `${accentColor}22` }}>
                                    <span style={{ fontFamily: 'var(--font-display)', color: accentColor, fontSize: '0.85rem', fontWeight: 700, minWidth: '1.5rem', paddingTop: '0.1rem' }}>{s.step}</span>
                                    <div>
                                        <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.2rem' }}>{s.title}</strong>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{s.detail}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Choosing d */}
                        <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Choosing the Right Number of Dimensions
                        </h3>
                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
                            {varianceRules.map((r) => (
                                <div key={r.rule} className="glass-panel" style={{ borderColor: `${accentColor}22` }}>
                                    <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.3rem', fontSize: '0.95rem' }}>{r.rule}</strong>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6 }}>{r.desc}</p>
                                </div>
                            ))}
                        </div>

                        {/* 3. Technique Comparison */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Technique Comparison
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                PCA works by finding straight-line directions. But what if the data is shaped like a rolled-up sheet of paper (the "Swiss Roll")? A straight-line projection would crush it — you'd lose the structure. Non-linear methods like LLE "unroll" the manifold first. Kernel PCA does this implicitly using the kernel trick. The right choice depends on your data's geometry and dataset size.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Linear methods (PCA, Random Projections) assume the manifold is a hyperplane. Non-linear methods handle curved manifolds but are more computationally expensive and sensitive to hyperparameters. For downstream supervised learning, PCA is usually the best starting point — use non-linear methods when you have evidence of strong non-linear structure (e.g. visualisation shows clusters that PCA doesn't separate).
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
                            {techniques.map((t) => (
                                <div key={t.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>{t.name}</h3>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', fontWeight: 600 }}>{t.type}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}><strong>Best for:</strong> {t.bestFor}</p>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Complexity:</strong> {t.complexity}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{t.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* 4. PCA as Preprocessing */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            PCA as a Preprocessing Step
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Rather than replacing your model, PCA works best as a preprocessing stage. Feed it your raw features, get back a smaller set of transformed features, then pass those to your SVM or neural network. This speeds up training and can even improve accuracy by removing noisy low-variance features.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Typical pipeline: StandardScaler → PCA(n_components=0.95) → classifier. The number of components is a hyperparameter to tune via cross-validation. Caution: do not use PCA to "reduce overfitting" blindly — it discards variance, not necessarily overfitting components. Regularisation (Ridge, dropout) is better targeted at overfitting. PCA's main win is speed and memory.
                            </p>
                        )}

                        {audience === 'Engineer' && (
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginTop: '1.5rem', marginBottom: '2rem' }}>
                                <p style={{ margin: '0 0 0.4rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>sklearn Pipeline Pattern</p>
                                <pre style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.83rem', lineHeight: 1.7, overflowX: 'auto' }}>{`pipe = Pipeline([
    ('scaler', StandardScaler()),
    ('pca',    PCA(n_components=0.95)),
    ('clf',    RandomForestClassifier()),
])
param_grid = {'pca__n_components': [0.90, 0.95, 0.99]}
GridSearchCV(pipe, param_grid, cv=5).fit(X_train, y_train)`}</pre>
                            </div>
                        )}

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
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the HOML series.</strong> These notes distil <em>Hands-On Machine Learning with Scikit-Learn, Keras &amp; TensorFlow</em> (3rd ed.) by Aurélien Géron. Dimensionality reduction bridges the supervised learning of earlier chapters and the unsupervised methods of Chapter 9.
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/homl-ch7-ensemble" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Previous</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.7 Ensemble Learning</p>
                                </div>
                            </Link>
                            <Link href="/knowledge/homl-ch9-unsupervised" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'right' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Next →</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.9 Unsupervised Learning</p>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
