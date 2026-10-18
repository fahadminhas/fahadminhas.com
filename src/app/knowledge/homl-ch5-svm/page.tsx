'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function Ch5SVM() {
    const { audience } = useAudience();
    const accentColor = '#10b981';

    const kernels = [
        {
            name: 'Linear',
            formula: 'K(a,b) = aᵀb',
            when: 'Linearly separable data, large datasets',
            params: 'C',
            note: 'Use LinearSVC — much faster O(m×n)',
        },
        {
            name: 'Polynomial',
            formula: 'K(a,b) = (γaᵀb + r)ᵈ',
            when: 'Polynomial feature relationships',
            params: 'degree d, coef0 r, C',
            note: 'coef0 controls high vs. low degree influence',
        },
        {
            name: 'RBF / Gaussian',
            formula: 'K(a,b) = exp(−γ‖a−b‖²)',
            when: 'Default choice for unknown structure',
            params: 'γ (1/2σ²), C',
            note: 'High γ = narrow bell → overfitting risk',
        },
        {
            name: 'Sigmoid',
            formula: 'K(a,b) = tanh(γaᵀb + r)',
            when: 'Neural-network-like decision boundaries',
            params: 'γ, coef0 r, C',
            note: 'Less common; behaves like 2-layer NN',
        },
    ];

    const complexityTable = [
        { cls: 'LinearSVC', train: 'O(m × n)', predict: 'O(n)', kernel: 'Linear only', note: 'Best for large/sparse' },
        { cls: 'SVC (linear)', train: 'O(m² × n) – O(m³ × n)', predict: 'O(n_sv × n)', kernel: 'Linear + kernels', note: 'Slow when m > ~10k' },
        { cls: 'SVC (RBF)', train: 'O(m² × n) – O(m³ × n)', predict: 'O(n_sv × n)', kernel: 'Any kernel', note: 'n_sv ≈ 20–60% of m' },
    ];

    const hyperparamGuide = [
        { param: 'C', effect: 'Low C = wide margin (more violations allowed). High C = hard margin (few violations). Controls bias–variance trade-off.', tip: 'Start at 1.0; tune via cross-val. Use smaller C when data is noisy.' },
        { param: 'γ (RBF)', effect: 'Low γ = wide Gaussian bell → smoother boundary. High γ = narrow bell → complex boundary, overfits.', tip: 'If overfit: lower γ. If underfit: raise γ. Always scale features first.' },
        { param: 'degree (Poly)', effect: 'Controls curve complexity. Degree 2–5 typical; higher risks overfitting.', tip: 'Combine with small C for regularisation. Use grid search.' },
        { param: 'ε (Regression)', effect: 'Half-width of insensitive tube. Points inside tube incur no penalty.', tip: 'Set ≈ expected noise level in labels.' },
    ];

    const mentalModels = [
        { num: '01', title: 'The street analogy', body: 'SVM finds the widest road between two classes. The road edges are the margin; the support vectors are the houses right on the kerb. Wider road = better generalisation.' },
        { num: '02', title: 'C is the tolerance dial', body: 'High C: "I refuse to misclassify anything, even if the margin shrinks." Low C: "Allow some errors to keep the margin wide." Low C regularises more.' },
        { num: '03', title: 'Kernels are feature space teleporters', body: 'The kernel trick computes dot products in a transformed (potentially infinite-dimensional) space without ever computing the transformation explicitly. O(1) extra cost.' },
        { num: '04', title: 'RBF γ = bell width', body: 'Each support vector casts a Gaussian "vote." High γ = tight votes (complex boundary). Low γ = broad votes (smooth boundary). Think of it as the reach of each training instance.' },
        { num: '05', title: 'Scale before SVM, always', body: 'SVMs are not scale-invariant. An unscaled feature with range [0, 10000] dominates the margin computation. StandardScaler first, every time.' },
        { num: '06', title: 'SVMs do not output probabilities natively', body: 'Platt scaling (probability=True in sklearn) adds a logistic layer post-hoc — but it is slow and cross-validated internally. For probabilities, Logistic Regression is often faster.' },
        { num: '07', title: 'Regression SVMs flip the objective', body: 'Instead of maximising the margin between classes, SVR tries to fit as many points as possible inside the ε-tube. Points outside the tube are the "support vectors" that define the regression line.' },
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

                    {/* Badges */}
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
                        <span style={{ background: `${accentColor}20`, color: accentColor, padding: '0.3rem 0.8rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600, border: `1px solid ${accentColor}40` }}>
                            HOML · Ch.5
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>April 2026</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>·</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>12 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Support Vector Machines: Maximum Margin, Kernel Tricks & Beyond
                    </h1>

                    {/* Lead paragraph */}
                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Imagine drawing a line between two groups of points. A basic classifier draws just any line that separates them. An SVM draws the thickest possible line — the one with the widest gap on both sides. That extra width is the "margin," and maximising it is what makes SVMs so robust to new data. And when a straight line won't cut it, the kernel trick secretly teleports the data into a higher dimension where it is linearly separable.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                SVMs find the decision boundary that maximises the margin between classes. Hard-margin SVMs require perfect separation; soft-margin (C hyperparameter) allows controlled misclassification. The kernel trick extends SVMs to non-linear boundaries by implicitly mapping data to high-dimensional feature spaces. Chapter 5 covers LinearSVC vs. SVC complexity, four kernel types, the dual problem and Mercer's theorem, and SVM regression with the ε-insensitive tube.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Hard-margin: minimise ½‖w‖² s.t. tᵢ(wᵀxᵢ+b)≥1. Soft-margin: add slack ξᵢ≥0, penalise Σξᵢ with C. Dual formulation: maximise Σαᵢ − ½ΣᵢΣⱼαᵢαⱼtᵢtⱼxᵢᵀxⱼ. Kernel trick: replace xᵢᵀxⱼ with K(xᵢ,xⱼ). LinearSVC O(m×n); SVC O(m²·n)–O(m³·n). Scale features. SVR: minimise ½‖w‖² s.t. |yᵢ−ŷᵢ|≤ε+ξᵢ.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. Large Margin Classification */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Large Margin Classification
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Picture two groups of points on a map. A "hard margin" SVM insists on zero misclassifications and finds the widest possible corridor between them. The points that sit right on the edge of that corridor are called support vectors — they alone determine where the boundary goes. Every other training point is irrelevant once the SVM is trained, which is why SVMs are so memory efficient.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                The hard-margin SVM seeks the hyperplane wᵀx+b=0 that maximises the geometric margin 2/‖w‖ subject to every training instance satisfying tᵢ(wᵀxᵢ+b)≥1. This is equivalent to minimising ½‖w‖². The instances lying exactly on the margin boundaries (tᵢ(wᵀxᵢ+b)=1) are the <strong style={{ color: 'var(--text-primary)' }}>support vectors</strong> — the decision function depends on these alone.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Hard-margin assumptions: data is linearly separable and outlier-free. Sensitive to a single outlier that forces the margin to near-zero. Practical consequence: always use soft-margin (SVC with C). The bias term b is found from the KKT conditions: b = (1/n_sv) Σ_i∈sv (tᵢ − wᵀxᵢ).
                            </p>
                        )}

                        {/* Hard vs soft margin cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            <div className="glass-panel" style={{ borderColor: '#ef444433', background: '#ef444408' }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: '#ef4444', marginBottom: '0.5rem' }}>Hard Margin</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>Zero misclassification allowed. Requires linearly separable data. One outlier can ruin the margin entirely. Not practical for noisy real-world data.</p>
                            </div>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: accentColor, marginBottom: '0.5rem' }}>Soft Margin (C)</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>Allows violations with slack variables ξᵢ. C penalises violations — low C = wide margin + more errors, high C = narrow margin + fewer errors. Use cross-val to tune C.</p>
                            </div>
                        </div>

                        {/* 2. Feature Scaling note */}
                        <div className="glass-panel" style={{ borderColor: '#f59e0b33', background: '#f59e0b08', marginBottom: '2rem' }}>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                <strong style={{ color: '#f59e0b' }}>⚠ Always scale features before training an SVM.</strong> SVMs are sensitive to feature scale — a feature with range [0, 10000] will dominate margin calculations over one with range [0, 1]. Use <code style={{ background: 'rgba(0,0,0,0.2)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>StandardScaler</code> or <code style={{ background: 'rgba(0,0,0,0.2)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>MinMaxScaler</code> inside a Pipeline.
                            </p>
                        </div>

                        {/* 3. Kernel Trick */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            The Kernel Trick
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Sometimes the data looks like two interleaved spirals — no straight line can separate them. The kernel trick secretly transforms the data into a higher-dimensional space where a flat hyperplane CAN separate them, then transforms the answer back. The clever part: you never actually compute the high-dimensional coordinates. The kernel function computes the dot product in that space directly, as if by magic.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                The dual form of the SVM depends on training instances only through dot products xᵢᵀxⱼ. Replacing this with a kernel function K(xᵢ, xⱼ) = φ(xᵢ)ᵀφ(xⱼ) implicitly computes dot products in a transformed space φ without ever computing φ explicitly. Mercer's theorem guarantees this works for any positive semi-definite kernel.
                            </p>
                        )}

                        {/* Kernel catalogue */}
                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                            {kernels.map((k) => (
                                <div key={k.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>{k.name} Kernel</h3>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'monospace' }}>{k.formula}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}><strong>Use when:</strong> {k.when}</p>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Key params:</strong> {k.params}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{k.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* 4. Computational Complexity */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            LinearSVC vs. SVC: Complexity Trade-offs
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                LinearSVC is like a specialised express train — it only handles straight-line boundaries, but it's dramatically faster on large datasets. SVC is the general train that can handle curves (via kernels) but slows down as your dataset grows, roughly as the cube of the number of samples.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                LinearSVC exploits the dual and primal formulations for linear kernels — training scales as O(m×n). SVC (via libsvm) must solve a quadratic programming problem that scales between O(m²·n) and O(m³·n) depending on implementation. For m &gt; ~10k instances, LinearSVC is strongly preferred for linear boundaries; for non-linear, consider kernel approximations (RBFSampler + SGD).
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                            {complexityTable.map((r) => (
                                <div key={r.cls} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>{r.cls}</h3>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'monospace' }}>Train: {r.train}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Predict:</strong> {r.predict} | <strong style={{ color: 'var(--text-secondary)' }}>Kernels:</strong> {r.kernel}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{r.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* 5. SVM Regression */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            SVM Regression
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                SVMs can also do regression. Instead of finding the widest corridor between two classes, SVR finds the narrowest tube around the data points. Points inside the tube don't count as errors — only points that fall outside the tube do. The ε parameter controls tube width: wider tube = simpler model.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                SVR reverses the margin objective: it tries to fit as many instances as possible <em>inside</em> the ε-insensitive tube (|yᵢ−ŷᵢ|≤ε) while minimising ‖w‖². Instances outside the tube are "support vectors" that anchor the regression line. Adding more training instances within the tube does not affect the model — a useful property for robustness to outliers.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                SVR objective: minimise ½‖w‖² subject to |yᵢ−(wᵀxᵢ+b)|≤ε+ξᵢ, ξᵢ≥0. Sklearn: <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>SVR(kernel='rbf', C=1.0, epsilon=0.1)</code>. <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>LinearSVR</code> for linear kernel + large datasets. Set ε ≈ noise level in labels. Scale features as always.
                            </p>
                        )}

                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginTop: '1.5rem', marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.5rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>ε-Insensitive Tube</p>
                            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                Points inside the tube: <strong style={{ color: accentColor }}>no penalty</strong>. Points outside by δ: penalty = δ (L1-style). The tube width 2ε is a hyperparameter — wider tube = more tolerance = simpler model. Narrowing ε raises sensitivity to residuals.
                            </p>
                        </div>

                        {/* 6. Hyperparameter Guide */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Hyperparameter Guide
                        </h2>
                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
                            {hyperparamGuide.map((h) => (
                                <div key={h.param} className="glass-panel" style={{ borderColor: `${accentColor}22` }}>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                        <span style={{ fontFamily: 'monospace', color: accentColor, fontSize: '1rem', fontWeight: 700, minWidth: '2.5rem', paddingTop: '0.1rem' }}>{h.param}</span>
                                        <div>
                                            <p style={{ margin: '0 0 0.35rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{h.effect}</p>
                                            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>💡 {h.tip}</p>
                                        </div>
                                    </div>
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
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the HOML series.</strong> These notes distil <em>Hands-On Machine Learning with Scikit-Learn, Keras &amp; TensorFlow</em> (3rd ed.) by Aurélien Géron. SVMs are particularly strong on small-to-medium datasets with well-defined class boundaries.
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/homl-ch4-training-models" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Previous</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.4 Training Models</p>
                                </div>
                            </Link>
                            <Link href="/knowledge/homl-ch6-decision-trees" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'right' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Next →</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.6 Decision Trees</p>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
