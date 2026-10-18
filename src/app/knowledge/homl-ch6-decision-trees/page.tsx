'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function Ch6DecisionTrees() {
    const { audience } = useAudience();
    const accentColor = '#10b981';

    const irisNodes = [
        { node: 'Root', test: 'petal length ≤ 2.45 cm', samples: 150, gini: '0.667', outcome: 'Left → setosa (pure)' },
        { node: 'Depth 1 Right', test: 'petal width ≤ 1.75 cm', samples: 100, gini: '0.500', outcome: 'Left/Right → versicolor/virginica' },
        { node: 'Depth 2 Left', test: 'petal length ≤ 4.95 cm', samples: 54, gini: '0.168', outcome: 'Left = likely versicolor' },
        { node: 'Depth 2 Right', test: 'petal length ≤ 4.85 cm', samples: 46, gini: '0.043', outcome: 'Right = mostly virginica' },
    ];

    const impurityMetrics = [
        {
            name: 'Gini Impurity',
            formula: 'Gᵢ = 1 − Σₖ pᵢ,ₖ²',
            range: '0 (pure) → 1 − 1/K (max impure)',
            default: 'Yes (sklearn default)',
            notes: 'Faster to compute. Tends to isolate the most frequent class into one branch.',
        },
        {
            name: 'Entropy',
            formula: 'Hᵢ = − Σₖ pᵢ,ₖ log₂(pᵢ,ₖ)',
            range: '0 (pure) → log₂(K) (max impure)',
            default: 'No (criterion="entropy")',
            notes: 'Slightly more balanced splits. More expensive (log calls). Usually produces similar trees.',
        },
    ];

    const regHyperparams = [
        { param: 'max_depth', effect: 'Maximum tree depth. Restricts splits at deeper levels.', tip: 'Start at 2–3, increase with cross-val. A key lever for underfitting vs. overfitting.' },
        { param: 'min_samples_split', effect: 'Node must have ≥ N samples to be split further.', tip: 'Default 2. Raise (e.g. 20) to prevent splits on tiny groups.' },
        { param: 'min_samples_leaf', effect: 'Each leaf must contain ≥ N training instances.', tip: 'Ensures leaves represent meaningful data subsets.' },
        { param: 'max_features', effect: 'Number of features evaluated per split.', tip: 'Random subsets add stochasticity. Basis of Random Forests.' },
        { param: 'max_leaf_nodes', effect: 'Hard cap on total leaf count.', tip: 'Alternative to max_depth. Grows best-first, not depth-first.' },
    ];

    const limitations = [
        {
            title: 'Axis-Aligned Boundaries',
            icon: '↔',
            body: 'CART only splits on one feature at a time — boundaries are always perpendicular to a feature axis. A 45° diagonal boundary requires many staircase splits. Oblique decision trees exist but sklearn does not include them.',
        },
        {
            title: 'High Variance',
            icon: '📊',
            body: 'Small data perturbations produce drastically different trees. Random seed, one flipped sample — different structure. This instability is why Chapter 7 introduces Random Forests: averaging many diverse trees cancels out individual variance.',
        },
        {
            title: 'No Extrapolation',
            icon: '🚧',
            body: 'Regression trees predict the mean of a training bin. For inputs outside the training range they output the nearest bin\'s mean — not an extrapolated line. They are inherently bounded by training data range.',
        },
    ];

    const mentalModels = [
        { num: '01', title: 'A tree is a series of yes/no questions', body: 'Each internal node is a question about one feature. Each leaf is an answer. Prediction is just traversing the path of answers from root to leaf — O(log₂m).' },
        { num: '02', title: 'CART is greedy, not globally optimal', body: 'At each node, CART picks the single best split — it does not backtrack to find the globally optimal tree. This is NP-hard to solve; greedy approximation is practical.' },
        { num: '03', title: 'Gini and entropy almost always agree', body: 'Both measure node purity; both are minimised when all samples belong to one class. Use gini (default) for speed; entropy if you suspect it will find slightly better trees — cross-validate either way.' },
        { num: '04', title: 'Regularise by restricting the tree, not the data', body: 'max_depth, min_samples_leaf, and max_leaf_nodes all add constraints that force the tree to generalise rather than memorise.' },
        { num: '05', title: 'Regression trees split on MSE reduction', body: 'CART for regression minimises MSE instead of Gini/entropy. Each split asks: "What single threshold reduces MSE the most?" Leaves predict the mean target in that region.' },
        { num: '06', title: 'Feature importance = impurity reduction share', body: 'Importance = total weighted impurity reduction caused by splits on that feature, normalised to sum to 1. Available as feature_importances_ in sklearn — a quick way to see which features the tree relies on most.' },
        { num: '07', title: 'Variance → Random Forests', body: 'A single decision tree\'s high variance is its main weakness. The fix (Ch.7): train many diverse trees on random data subsets and average their predictions. Individual variance averages out; bias stays low.' },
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
                            HOML · Ch.6
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>April 2026</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>·</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>11 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Decision Trees: CART, Gini, and Growing Interpretable Models
                    </h1>

                    {/* Lead paragraph */}
                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Decision trees are the most human-readable machine learning model. Every prediction is a series of yes/no questions about the input features — the same logic a doctor uses to diagnose, or a botanist to identify a flower. Chapter 6 shows how sklearn grows these trees automatically, how to prevent them from memorising the training data, and where they fall short (a problem Chapter 7 solves with Random Forests).
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Chapter 6 covers the CART algorithm (greedy binary splitting on Gini impurity or entropy), the Iris walkthrough, training O(n·m·log m) and prediction O(log₂m), regularisation hyperparameters (max_depth, min_samples_leaf, etc.), regression trees minimising MSE, and the three key limitations: axis-aligned boundaries, high variance (→ Random Forests), and no extrapolation.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                CART: greedy binary, minimises J(k,t) = (m_left/m)Gᵢ_left + (m_right/m)Gᵢ_right per split. Gini: Gᵢ=1−Σpᵢ,ₖ². Train O(n·m·log m); predict O(log₂m). Sklearn: DecisionTreeClassifier(criterion='gini', max_depth=None). feature_importances_ = normalised weighted impurity reduction. No global optimality guarantee — greedy NP-hard approximation. High variance → use RandomForestClassifier.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. CART Algorithm */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            The CART Algorithm
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                CART (Classification and Regression Trees) grows a tree by always asking the one question that best splits the data into purer groups. "Purer" means one class dominates. It keeps asking questions — deeper and deeper — until every group is perfectly pure or a stopping rule triggers (like "no node with fewer than 5 samples can be split"). It is greedy: it picks the best split right now, not the globally best tree.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                At each node, CART evaluates every feature and every threshold, selecting the pair (k, tₖ) that minimises the weighted impurity cost:
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '1.5rem' }}>
                                <p style={{ fontFamily: 'monospace', color: 'var(--text-primary)', fontSize: '0.95rem', margin: '0 0 0.5rem' }}>
                                    J(k, tₖ) = (m_left / m) · Gᵢ_left + (m_right / m) · Gᵢ_right
                                </p>
                                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                    Training complexity: O(n · m · log m) — each level sorts m instances across n features. Prediction: O(log₂m) — traverse root to leaf.
                                </p>
                            </div>
                        )}

                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                CART is NP-hard to solve globally. The greedy approximation is practical but not optimal. The tree is binary — always two children. sklearn presorts features for efficiency. <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>splitter='random'</code> evaluates random thresholds instead of exhaustive search — faster, slightly less optimal, used inside ExtraTrees.
                            </p>
                        )}

                        {/* 2. Iris node walkthrough */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Reading a Decision Tree: Iris Walkthrough
                        </h2>

                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Each tree node stores: the split condition, sample count, class distribution (value), and impurity (Gini). A leaf's predicted class is simply the majority class. Nodes with Gini=0 are pure — all samples belong to one class.
                        </p>

                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
                            {irisNodes.map((n) => (
                                <div key={n.node} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                                        <strong style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>{n.node}</strong>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'monospace' }}>Gini = {n.gini}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Test: <code style={{ background: 'var(--bg-secondary)', padding: '0.1rem 0.3rem', borderRadius: '3px', fontSize: '0.85rem' }}>{n.test}</code></p>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>Samples: {n.samples}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{n.outcome}</p>
                                </div>
                            ))}
                        </div>

                        {/* 3. Gini vs Entropy */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Gini Impurity vs. Entropy
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Both Gini and entropy measure how mixed a node is. A node with all samples of one class scores 0 (perfectly pure). A node evenly split between two classes scores close to 1 (maximally impure). In practice, the two metrics almost always produce identical trees — Gini is faster to compute so it is the default.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Both measure node impurity; both equal 0 for a pure node. Gini tends to isolate the most frequent class in one branch (pure leaf faster). Entropy tends to produce slightly more balanced trees. In practice the difference is negligible — use Gini for speed, entropy if you want to try a second option during hyperparameter search.
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                            {impurityMetrics.map((m) => (
                                <div key={m.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{m.name}</h3>
                                    <p style={{ fontFamily: 'monospace', color: accentColor, fontSize: '0.88rem', marginBottom: '0.5rem' }}>{m.formula}</p>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Range:</strong> {m.range}</p>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Default:</strong> {m.default}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{m.notes}</p>
                                </div>
                            ))}
                        </div>

                        {/* 4. Regularisation */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Regularisation: Constraining the Tree
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                An unconstrained decision tree will grow until every single training point is in its own leaf — a perfect fit on training data, useless on new data. Regularisation parameters act as pruning rules: don't split if the node is too small, don't go deeper than a certain level, cap the total number of leaves. This forces the tree to learn general patterns rather than memorising every detail.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                sklearn uses pre-pruning (stopping criteria) rather than post-pruning (grow then prune). The key knobs: max_depth, min_samples_split, min_samples_leaf, max_features, max_leaf_nodes. Alternatively, <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>ccp_alpha</code> enables minimal cost-complexity pruning (post-pruning) — prune leaves whose impurity reduction doesn't justify the complexity cost.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
                            {regHyperparams.map((h) => (
                                <div key={h.param} className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', borderColor: `${accentColor}22` }}>
                                    <span style={{ fontFamily: 'monospace', color: accentColor, fontSize: '0.9rem', fontWeight: 700, minWidth: '7rem', paddingTop: '0.1rem' }}>{h.param}</span>
                                    <div>
                                        <p style={{ margin: '0 0 0.3rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{h.effect}</p>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>💡 {h.tip}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 5. Regression Trees */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Regression Trees
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Decision trees can also predict numbers, not just categories. Instead of finding the purest class split, a regression tree finds the split that makes each resulting group's numbers as similar as possible (minimising variance). Leaves predict the average of all training values in that region.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                CART for regression replaces Gini with MSE as the splitting criterion. The leaf prediction is the mean of target values in that region. Regularisation works identically to classification trees. Key limitation: regression trees cannot extrapolate — for inputs outside the training range, they return the mean of the nearest training region (horizontal plateau).
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                CART cost: J(k,tₖ) = (m_left/m)·MSE_left + (m_right/m)·MSE_right, where MSE_node = (1/m_node) Σ(yᵢ−ȳ_node)². sklearn: <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>DecisionTreeRegressor(criterion='squared_error', max_depth=2)</code>. Predict = mean of leaf samples. No extrapolation beyond training range. Alternative criterion: <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>'friedman_mse'</code> (uses Friedman's improvement metric).
                            </p>
                        )}

                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginTop: '1.5rem', marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.5rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Regression CART Split Cost</p>
                            <p style={{ fontFamily: 'monospace', color: accentColor, fontSize: '0.95rem', margin: '0 0 0.5rem' }}>
                                J(k, tₖ) = (m_left / m) · MSE_left + (m_right / m) · MSE_right
                            </p>
                            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                Each leaf predicts ȳ_node = mean of targets in that region. Minimising MSE = minimising prediction variance within regions.
                            </p>
                        </div>

                        {/* 6. Limitations */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Limitations
                        </h2>

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
                            {limitations.map((l) => (
                                <div key={l.title} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                        <span style={{ fontSize: '1.4rem', minWidth: '1.8rem' }}>{l.icon}</span>
                                        <div>
                                            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.4rem' }}>{l.title}</h3>
                                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>{l.body}</p>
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
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the HOML series.</strong> These notes distil <em>Hands-On Machine Learning with Scikit-Learn, Keras &amp; TensorFlow</em> (3rd ed.) by Aurélien Géron. Decision trees are the building block for ensemble methods — understanding their strengths and weaknesses is essential for Chapter 7 (Random Forests and Gradient Boosting).
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/homl-ch5-svm" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Previous</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.5 Support Vector Machines</p>
                                </div>
                            </Link>
                            <Link href="/knowledge/homl-ch7-ensemble" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'right' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Next →</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.7 Ensemble Learning</p>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
