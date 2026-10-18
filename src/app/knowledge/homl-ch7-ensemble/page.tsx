'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function Ch7Ensemble() {
    const { audience } = useAudience();
    const accentColor = '#10b981';

    const votingComparison = [
        {
            name: 'Hard Voting',
            mechanism: 'Each classifier votes a class; majority wins',
            best: 'Diverse classifiers, roughly equal accuracy',
            note: 'Simple majority rule — no probability needed',
        },
        {
            name: 'Soft Voting',
            mechanism: 'Average predicted class probabilities; argmax wins',
            best: 'Classifiers that output calibrated probabilities',
            note: 'Usually outperforms hard voting; requires predict_proba()',
        },
    ];

    const samplingMethods = [
        { name: 'Bagging', sampling: 'Bootstrap (with replacement)', across: 'Instances', note: 'Some instances repeated; ~63% unique per bag' },
        { name: 'Pasting', sampling: 'Without replacement', across: 'Instances', note: 'No repeats; smaller effective diversity' },
        { name: 'Random Patches', sampling: 'Bootstrap', across: 'Instances + Features', note: 'Sample both instances and features' },
        { name: 'Random Subspaces', sampling: 'All instances', across: 'Features only', note: 'Good for high-dimensional data (images, text)' },
    ];

    const boostingComparison = [
        {
            name: 'AdaBoost',
            sequential: 'Yes',
            mechanism: 'Re-weight misclassified instances; each predictor focuses on predecessors\' errors',
            formula: 'αⱼ = η · log((1 − rⱼ) / rⱼ)',
            note: 'sklearn: AdaBoostClassifier(base_estimator=DecisionTreeClassifier(max_depth=1))',
        },
        {
            name: 'Gradient Boosting',
            sequential: 'Yes',
            mechanism: 'Fit each tree to the residual errors (pseudo-residuals) of the previous ensemble',
            formula: 'hⱼ(x) fits ∇loss of ensemble so far',
            note: 'learning_rate = shrinkage; smaller → need more trees but generalises better',
        },
        {
            name: 'Histogram-Based GB (HGB)',
            sequential: 'Yes',
            mechanism: 'Bins continuous features into b bins; splits evaluated on histogram counts',
            formula: 'O(b × m) vs O(n × m × log m)',
            note: 'sklearn HistGradientBoostingClassifier; supports NaN, categoricals natively',
        },
    ];

    const rfFeatureImportance = [
        { feature: 'Petal length', importance: '44.1%' },
        { feature: 'Petal width', importance: '42.3%' },
        { feature: 'Sepal length', importance: '10.1%' },
        { feature: 'Sepal width', importance: '3.5%' },
    ];

    const mentalModels = [
        { num: '01', title: 'Wisdom of crowds', body: 'Aggregating many diverse, independent predictors almost always beats the best single predictor. The key word is diverse — correlated errors don\'t cancel out.' },
        { num: '02', title: 'Bagging reduces variance, not bias', body: 'Bootstrap sampling creates diverse trees; averaging smooths out individual tree\'s variance. Bias is roughly unchanged. This is why it helps with high-variance models like deep trees.' },
        { num: '03', title: 'OOB evaluation is free cross-validation', body: '~37% of instances are never seen by each tree (out-of-bag). These form a natural validation set. Set oob_score=True and you get a bias-corrected generalization estimate without a separate val split.' },
        { num: '04', title: 'Random Forests add feature randomness to bagging', body: 'Each tree not only sees a bootstrap sample but also evaluates only √n features per split. This decorrelates the trees further — more diversity, bigger variance reduction.' },
        { num: '05', title: 'AdaBoost focuses on the hard examples', body: 'Misclassified instances get higher weights in the next round. The ensemble ends up as a weighted vote where accurate-on-hard-instances classifiers have more influence. SAMME.R uses probabilities for softer weighting.' },
        { num: '06', title: 'Gradient Boosting = iterative residual fitting', body: 'Each tree fits the negative gradient of the loss — for MSE, these are simply the residuals. The model improves by always correcting what the current ensemble got wrong.' },
        { num: '07', title: 'Learning rate is shrinkage', body: 'Multiplying each tree contribution by a small η (e.g. 0.1) requires more trees but strongly regularises the model. Lower η + more trees (via early stopping) almost always beats high η + few trees.' },
        { num: '08', title: 'Stacking replaces averaging with learning', body: 'Instead of averaging predictions, a meta-learner (blender) is trained on the base predictions. It can learn to trust some predictors more than others depending on the instance — more flexible than simple voting.' },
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
                            HOML · Ch.7
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>April 2026</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>·</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>15 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Ensemble Learning: Random Forests, Boosting & Stacking
                    </h1>

                    {/* Lead paragraph */}
                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                A single decision tree is fragile — one noisy training sample can send branches in a wildly different direction. Ensemble methods fix this by training many models and combining their votes. A Random Forest is a crowd of slightly different trees; AdaBoost trains each new model to focus on what the previous ones got wrong; Gradient Boosting has every new tree patch the residual errors of all previous trees. Chapter 7 shows why the best models in ML competitions are almost always ensembles.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Chapter 7 covers voting classifiers (hard/soft), bagging vs. pasting, out-of-bag evaluation, Random Patches/Subspaces, RandomForestClassifier (√n features per split), ExtraTrees, feature importance, AdaBoost (SAMME/SAMME.R), Gradient Boosting with shrinkage and early stopping, Histogram-Based GBT (O(b×m)), and Stacking with a blender/meta-learner. The chapter explains why ensembles dominate Kaggle leaderboards.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Bagging: BaggingClassifier(n_estimators=500, max_samples=100, bootstrap=True, oob_score=True) → oob_score_≈0.896 vs test 0.92. RF: max_features=√n_features; feature_importances_ = normalised weighted Gini reduction. AdaBoost: αⱼ=η·log((1−rⱼ)/rⱼ), sample weights wᵢ←wᵢ·exp(αⱼ) if wrong. GBT: GradientBoostingRegressor(n_estimators=500, learning_rate=0.1, subsample=0.25) + n_iter_no_change=10 → early stop at 92 trees. HGB: HistGradientBoostingClassifier O(b·m) train, supports NaN/categoricals.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. Voting Classifiers */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Voting Classifiers
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                The simplest ensemble: train a handful of different classifiers (logistic regression, SVM, decision tree) and let them vote on each prediction. Like asking five doctors for a diagnosis — if four say "benign," you go with that. Hard voting counts raw class votes; soft voting averages the confidence scores, which usually works better because it weights high-confidence predictions more.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                A voting classifier aggregates predictions from diverse base estimators. The key requirement is diversity — identical classifiers trained on identical data will make identical errors that don't cancel. Soft voting typically outperforms hard voting because it incorporates confidence information; a classifier that is 99% confident on a class outweighs one that is 51% confident.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            {votingComparison.map((v) => (
                                <div key={v.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{v.name}</h3>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{v.mechanism}</p>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Best when:</strong> {v.best}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{v.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* 2. Bagging, Pasting & Sampling */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Bagging, Pasting & Sampling Variants
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Instead of different model types, you can use the same model type trained on different random slices of the training data. Bagging takes random subsets with replacement (some training samples appear multiple times; some not at all). Pasting takes subsets without replacement. The variation in training data creates diverse models — and diverse errors cancel out when you average predictions.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Bootstrap aggregating (Bagging) trains each predictor on a bootstrap sample of m instances (drawn with replacement). Each bag contains ~63.2% unique instances. The ~37% not drawn form the out-of-bag (OOB) set — a free validation set. Predictions are aggregated by majority vote (classification) or mean (regression). Bagging reduces variance; bias is largely unchanged.
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                            {samplingMethods.map((s) => (
                                <div key={s.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{s.name}</h3>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Sampling:</strong> {s.sampling}</p>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Across:</strong> {s.across}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{s.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* OOB highlight */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.4rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Out-of-Bag (OOB) Evaluation</p>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                Each tree sees ~63% of instances; the remaining ~37% are never used for training that tree. They form a natural held-out set. <code style={{ background: 'rgba(0,0,0,0.15)', padding: '0.1rem 0.3rem', borderRadius: '3px', fontSize: '0.85rem' }}>oob_score=True</code> in BaggingClassifier computes this automatically. Example: oob_score_=0.896, test accuracy=0.92 — close enough that OOB is often a good substitute for a separate validation split.
                            </p>
                        </div>

                        {/* 3. Random Forests & ExtraTrees */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Random Forests & ExtraTrees
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                A Random Forest is bagging applied to decision trees, with a twist: each tree considers only a random subset of features at each split. This extra randomness makes the trees more different from each other, which means their errors are less correlated and cancel out more effectively when you take the majority vote.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                RandomForestClassifier = BaggingClassifier of DecisionTrees with max_features=√n_features. The feature subsampling at each split decorrelates trees beyond what bootstrap sampling alone achieves. ExtraTrees (Extremely Randomized Trees) goes further — it also uses random thresholds per feature (splitter='random'), trading slightly higher bias for lower variance and much faster training.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                RF: <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>RandomForestClassifier(n_estimators=500, max_features='sqrt', oob_score=True, n_jobs=-1)</code>. Default max_features: sqrt(n) for classification, n for regression. ExtraTrees: <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>ExtraTreesClassifier</code> — random threshold selection at each split eliminates sorted-feature overhead, O(m) per split vs O(m log m). Use cross-val to decide RF vs ExtraTrees.
                            </p>
                        )}

                        {/* Feature importance */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, marginTop: '1.5rem', marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.75rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Feature Importance — Iris Dataset Example</p>
                            <p style={{ margin: '0 0 0.75rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Importance = normalised weighted impurity reduction. Available via <code style={{ background: 'var(--bg-secondary)', padding: '0.1rem 0.3rem', borderRadius: '3px', fontSize: '0.82rem' }}>feature_importances_</code></p>
                            <div style={{ display: 'grid', gap: '0.5rem' }}>
                                {rfFeatureImportance.map((f) => (
                                    <div key={f.feature} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <span style={{ minWidth: '8rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{f.feature}</span>
                                        <div style={{ flex: 1, background: 'var(--border-subtle)', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                                            <div style={{ width: f.importance, height: '100%', background: accentColor, borderRadius: '4px' }} />
                                        </div>
                                        <span style={{ minWidth: '3.5rem', color: accentColor, fontSize: '0.85rem', fontWeight: 600, textAlign: 'right' }}>{f.importance}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 4. Boosting */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Boosting: AdaBoost & Gradient Boosting
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Boosting trains models sequentially rather than in parallel. Each new model looks at where the previous ones failed and tries harder on those cases. AdaBoost literally increases the weight of misclassified examples so the next model pays more attention to them. Gradient Boosting takes a different path: each new tree fits the errors (residuals) left by all previous trees combined. The result is a very powerful, precise model that improves incrementally.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Unlike bagging (parallel, variance reduction), boosting trains predictors sequentially. Each predictor attempts to correct the errors of its predecessor. The key trade-off: boosting reduces both bias and variance but is sensitive to noisy data (overfits outliers more than bagging). A learning rate (shrinkage) moderates each tree's contribution.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                            {boostingComparison.map((b) => (
                                <div key={b.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>{b.name}</h3>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', fontFamily: 'monospace' }}>{b.formula}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.3rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{b.mechanism}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{b.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* GBT Early Stopping */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '2rem' }}>
                            <p style={{ margin: '0 0 0.4rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Early Stopping in Gradient Boosting</p>
                            {audience === 'Layman' && (
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>Watch the validation error as you add more trees. The moment it stops improving (or starts getting worse), stop adding trees. This prevents overfitting without manual tuning of n_estimators.</p>
                            )}
                            {audience !== 'Layman' && (
                                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                    Set <code style={{ background: 'rgba(0,0,0,0.15)', padding: '0.1rem 0.3rem', borderRadius: '3px', fontSize: '0.85rem' }}>n_iter_no_change=10</code> in GradientBoostingRegressor — training stops when val loss doesn't improve for 10 rounds. Example: n_estimators=500 + early stopping → best at 92 trees. With <code style={{ background: 'rgba(0,0,0,0.15)', padding: '0.1rem 0.3rem', borderRadius: '3px', fontSize: '0.85rem' }}>subsample=0.25</code> (Stochastic GB) each tree trains on a random 25% of instances — faster training, additional regularisation.
                                </p>
                            )}
                        </div>

                        {/* 5. Stacking */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Stacking (Stacked Generalisation)
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Voting says "majority wins." Stacking says "let's train another model to figure out how to best combine the votes." The first layer (base predictors) each make predictions. A second-layer model (the blender or meta-learner) learns from those predictions — it figures out which base predictor to trust on which type of input.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                The training set is split into K folds. For each fold, base predictors are trained on the remaining K−1 folds and used to predict the hold-out fold. These out-of-fold predictions form the blending dataset. The meta-learner is then trained on this blending set, learning an optimal combination of base predictions. sklearn: <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>StackingClassifier</code>.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>StackingClassifier(estimators=[('rf', rf), ('svm', svm)], final_estimator=LogisticRegression())</code>. Cross-validation prevents base predictors from overfitting to the blending training set. Stack multiple layers by feeding the blender's output into yet another meta-learner — diminishing returns after 2 layers in practice.
                            </p>
                        )}

                        {/* Stacking flow */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            {['Layer 1: Base Predictors\n(Random Forest, SVM, etc.)', 'Blending Dataset\n(Out-of-fold predictions)', 'Layer 2: Meta-Learner\n(e.g. Logistic Regression)'].map((t, i) => (
                                <div key={i} className="glass-panel" style={{ borderColor: `${accentColor}33`, textAlign: 'center' }}>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{t}</p>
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
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the HOML series.</strong> These notes distil <em>Hands-On Machine Learning with Scikit-Learn, Keras &amp; TensorFlow</em> (3rd ed.) by Aurélien Géron. Ensemble methods — especially Gradient Boosted Trees — are the dominant approach in structured/tabular ML competitions.
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/homl-ch6-decision-trees" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Previous</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.6 Decision Trees</p>
                                </div>
                            </Link>
                            <Link href="/knowledge/homl-ch8-dimensionality-reduction" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'right' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Next →</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.8 Dimensionality Reduction</p>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
