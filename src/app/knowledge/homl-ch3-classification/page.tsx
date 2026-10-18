'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function HOMLCH3Page() {
    const { audience } = useAudience();
    const accentColor = '#10b981';

    return (
        <div>
            {/* ── Hero ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingBottom: '3rem' }}>
                <div className="container">
                    <Link href="/knowledge" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '2rem' }}>
                        ← Back to Knowledge Hub
                    </Link>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                        <span style={{ display: 'inline-block', padding: '0.3rem 0.8rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', background: `${accentColor}22`, color: accentColor, border: `1px solid ${accentColor}44` }}>
                            Machine Learning
                        </span>
                        <span style={{ display: 'inline-block', padding: '0.3rem 0.8rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.08)' }}>
                            HOML · Chapter 3
                        </span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>April 2026 · 15 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontSize: '3rem', fontFamily: 'var(--font-display)', lineHeight: 1.2, marginBottom: '1.5rem', maxWidth: '800px' }}>
                        Classification: Beyond Accuracy — The Full Evaluator's Toolkit
                    </h1>

                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, maxWidth: '760px' }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.05rem' }}>
                                Why accuracy is a terrible measure for most classifiers, and what to use instead. This article walks through the full toolkit — confusion matrices, precision, recall, F1, ROC curves — using MNIST handwritten digits as the playground. You'll see why a model that predicts "not 5" for every single digit can claim 91% accuracy while being completely useless.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.05rem' }}>
                                Chapter 3 distilled: the MNIST dataset as a pedagogical vehicle for binary, multiclass, multilabel, and multioutput classification. The chapter's real contribution is its thorough treatment of evaluation metrics and the insight that accuracy systematically misleads on imbalanced datasets.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.05rem' }}>
                                SGDClassifier binary classification with cross_val_predict; confusion matrix TP/FP/FN/TN; precision_score=0.837, recall=0.651, f1=0.733; precision_recall_curve + ROC + AUC; RandomForest PR AUC=0.998 vs SGD=0.960; OvR/OvO multiclass strategies; multilabel with KNN + ClassifierChain; multioutput image denoising.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Article Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            The MNIST Playground
                        </h2>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                MNIST is the "Hello World" of machine learning — 70,000 handwritten digit images, each 28×28 pixels, labelled 0–9. It's small enough to experiment on a laptop but complex enough to illustrate every major classification challenge. Chapter 3 uses it to build a classifier that detects whether a digit is a "5" — then systematically tears apart every way you might try to measure how good that classifier actually is.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                MNIST: 70,000 images, 28×28 = 784 features per instance, 10 classes. Standard split: 60,000 training / 10,000 test. The dataset is already shuffled, so cross-validation folds are IID. Chapter 3 creates a binary classification task — "is this a 5?" — to explore metrics in depth before generalising to multiclass and multilabel settings. The base classifier is <code style={{ background: 'rgba(255,255,255,0.07)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>SGDClassifier</code> (linear, stochastic gradient descent, handles large datasets well).
                            </p>
                        )}

                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            The Accuracy Trap
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                            Accuracy seems like the obvious metric. It's not. On the MNIST "5 detector", only ~10% of images are actually 5s. A classifier that always predicts "not 5" achieves 90%+ accuracy — better than many real models — while being completely worthless.
                        </p>
                        <div className="glass-panel" style={{ borderLeft: `4px solid #ef4444`, marginBottom: '2rem' }}>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0 }}>
                                <strong style={{ color: '#ef4444' }}>The imbalance problem:</strong> cross_val_score(SGDClassifier, accuracy) returns ~96%. Then cross_val_score(DummyClassifier(strategy="most_frequent"), accuracy) returns 91%. The SGD model is barely 5 points better than always predicting "not 5". Accuracy is <em>always misleading on skewed datasets</em>.
                            </p>
                        </div>

                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            The Confusion Matrix
                        </h2>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                A confusion matrix breaks every prediction into four buckets: correctly predicted positives (true positives), correctly predicted negatives (true negatives), negatives wrongly called positive (false positives), and positives wrongly called negative (false negatives). All four together tell a far richer story than a single accuracy number.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                Generate out-of-sample predictions with <code style={{ background: 'rgba(255,255,255,0.07)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>cross_val_predict(sgd_clf, X_train, y_train_5, cv=3)</code>, then call <code style={{ background: 'rgba(255,255,255,0.07)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>confusion_matrix(y_train_5, y_train_pred)</code>. Each row is the actual class; each column is the predicted class.
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: 'rgba(255,255,255,0.08)', borderRadius: '8px', overflow: 'hidden', marginBottom: '2rem' }}>
                            {[
                                { label: 'True Negative', value: '53,892', sub: 'Correctly said "not 5"', color: accentColor },
                                { label: 'False Positive', value: '687', sub: 'Said "5" — it wasn\'t', color: '#f59e0b' },
                                { label: 'False Negative', value: '1,891', sub: 'Said "not 5" — it was', color: '#ef4444' },
                                { label: 'True Positive', value: '3,530', sub: 'Correctly said "5"', color: accentColor },
                            ].map(c => (
                                <div key={c.label} className="glass-panel" style={{ borderRadius: 0, padding: '1.25rem', textAlign: 'center', margin: 0 }}>
                                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: c.color, fontFamily: 'monospace' }}>{c.value}</div>
                                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem', margin: '4px 0' }}>{c.label}</div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{c.sub}</div>
                                </div>
                            ))}
                        </div>

                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            Precision, Recall, and the F1 Score
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                            Three metrics derived from the confusion matrix tell the story that accuracy hides.
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '2rem' }}>
                            {[
                                {
                                    name: 'Precision', formula: 'TP / (TP + FP)', value: '0.837',
                                    Layman: 'When the model shouts "5!", how often is it right? Out of all the images it flagged as 5s, 83.7% actually were.',
                                    Reviewer: 'Positive predictive value. High precision means low false alarm rate. Precision=0.837 means 83.7% of predicted 5s are genuinely 5s. Useful when false positives are costly (e.g., flagging legitimate emails as spam).',
                                    Engineer: 'precision = TP/(TP+FP) = 3530/(3530+687) = 0.837. precision_score(y_train_5, y_train_pred). Sensitive to threshold: raising the decision threshold increases precision at the cost of recall.',
                                },
                                {
                                    name: 'Recall', formula: 'TP / (TP + FN)', value: '0.651',
                                    Layman: 'Out of all the actual 5s in the dataset, how many did the model catch? Only 65.1% — nearly a third of real 5s were missed.',
                                    Reviewer: 'Sensitivity / true positive rate. Recall=0.651 means 34.9% of genuine 5s are missed. Important when missing a positive is costly (e.g., failing to detect cancer).',
                                    Engineer: 'recall = TP/(TP+FN) = 3530/(3530+1891) = 0.651. recall_score(y_train_5, y_train_pred). There is always a precision-recall trade-off: predicting positive for everything achieves perfect recall but precision collapses to the base rate.',
                                },
                                {
                                    name: 'F1 Score', formula: '2 × P×R / (P+R)', value: '0.733',
                                    Layman: 'A single number that balances precision and recall. It is the harmonic mean — it punishes heavily if either metric is very low. 0.733 tells a much truer story than 96% accuracy.',
                                    Reviewer: 'Harmonic mean of precision and recall. Appropriate when both false positives and false negatives matter roughly equally. The harmonic mean penalises extreme imbalances between P and R.',
                                    Engineer: 'f1 = 2*P*R/(P+R) = 0.733. f1_score(y_train_5, y_train_pred). For imbalanced classes, consider F_β = (1+β²)·P·R/(β²·P+R): β<1 favours precision, β>1 favours recall. Use macro/micro/weighted averaging for multiclass.',
                                },
                            ].map(m => (
                                <div key={m.name} className="glass-panel" style={{ padding: '1.1rem 1.4rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '8px' }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>{m.name}</span>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            <code style={{ fontSize: '0.8rem', color: accentColor, background: `${accentColor}15`, padding: '2px 8px', borderRadius: '4px' }}>{m.formula}</code>
                                            <span style={{ fontWeight: 800, color: accentColor, fontFamily: 'monospace', fontSize: '1rem' }}>{m.value}</span>
                                        </div>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.93rem' }}>{m[audience]}</p>
                                </div>
                            ))}
                        </div>

                        <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', marginBottom: '0.75rem', color: accentColor }}>
                            The Precision / Recall Trade-off
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                            Every classifier has a decision threshold. Raising it increases precision (fewer false alarms) but decreases recall (more misses). The precision-recall curve plots this trade-off across all thresholds. The right threshold depends entirely on the business cost of each error type — there is no universally correct setting.
                        </p>

                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            ROC Curve and AUC
                        </h2>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                The ROC curve plots "true positive rate" (how many real 5s did we catch?) against "false positive rate" (how many non-5s did we accidentally flag?). A perfect classifier hits the top-left corner. The AUC summarises the whole curve in one number — 1.0 is perfect, 0.5 is random guessing.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                ROC plots TPR (recall) vs FPR (1 − specificity) across all thresholds. AUC = area under the ROC curve: 1.0 perfect, 0.5 random. Prefer the PR curve when the positive class is rare; prefer ROC when you care about the negative class too. The RandomForest dominates on both curves.
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            {[
                                { model: 'SGDClassifier', f1: '0.733', rocAuc: '0.960', note: 'Linear, fast, handles large data' },
                                { model: 'RandomForest', f1: '0.924', rocAuc: '0.998', note: 'Ensemble, much stronger baseline' },
                            ].map(r => (
                                <div key={r.model} className="glass-panel" style={{ padding: '1.1rem' }}>
                                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.6rem' }}>{r.model}</div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>F1</span>
                                        <span style={{ color: accentColor, fontWeight: 700, fontFamily: 'monospace' }}>{r.f1}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>ROC AUC</span>
                                        <span style={{ color: accentColor, fontWeight: 700, fontFamily: 'monospace' }}>{r.rocAuc}</span>
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: '8px' }}>{r.note}</div>
                                </div>
                            ))}
                        </div>

                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            Beyond Binary: Multiclass, Multilabel, Multioutput
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '2rem' }}>
                            {[
                                {
                                    name: 'Multiclass (OvR / OvO)',
                                    Layman: 'To classify 10 digits with a binary classifier, train 10 separate "is it this digit?" detectors and take the most confident one (OvR). Or train one detector per pair of classes (OvO). Scikit-Learn picks the right strategy automatically.',
                                    Reviewer: 'OvR: n_classes binary classifiers, pick highest confidence score. OvO: n(n-1)/2 classifiers, majority vote. OvR preferred for most algorithms. OvO preferred when the algorithm scales poorly with dataset size (like SVMs). Error analysis on the normalised confusion matrix reveals which class pairs confuse the model.',
                                    Engineer: 'SGDClassifier auto-wraps in OneVsRestClassifier. SVC auto-uses OvO. Force either: OneVsRestClassifier(SVC()). Error analysis: cm / cm.sum(axis=1, keepdims=True) normalises rows. Off-diagonal hotspots identify digit pairs that need discriminating features (e.g., counting closed loops in 3 vs 8).',
                                },
                                {
                                    name: 'Multilabel Classification',
                                    Layman: 'Sometimes an instance belongs to multiple categories at once — a photo can contain both a dog and a cat. Multilabel classification outputs a vector of binary flags, one per possible class.',
                                    Reviewer: 'Output is a binary vector: for "large number" and "odd number" detectors on MNIST, [1, 0] means large but even. KNeighborsClassifier supports multilabel natively. ClassifierChain models label dependencies: each classifier uses the predictions of all preceding ones as additional features.',
                                    Engineer: 'y_multilabel = np.c_[(y_train >= 7), (y_train % 2 == 1)]. KNeighborsClassifier().fit(X_train, y_multilabel). Evaluate with f1_score(y_multilabel, y_pred, average="macro") or "weighted" for imbalanced label frequencies. ClassifierChain(SVC()) exploits label correlations for improved accuracy.',
                                },
                                {
                                    name: 'Multioutput Classification',
                                    Layman: 'Each output can take more than two values. The chapter\'s example: add random noise to MNIST images and train the model to output the clean image. Each output pixel is a class (0–255), not just 0/1.',
                                    Reviewer: 'Generalisation of multilabel: each label is multiclass. The denoising MNIST task uses noisy images as input and clean images as targets. The model outputs 784 values (one per pixel), each in 0–255 — a reconstruction task expressed as classification.',
                                    Engineer: 'noise = np.random.randint(0, 100, (len(X_train), 784)); X_train_mod = X_train + noise. KNeighborsClassifier().fit(X_train_mod, X_train). Predict on noisy test image → recover clean digit. This is a toy denoising approach using memorisation rather than learned representations.',
                                },
                            ].map(m => (
                                <div key={m.name} className="glass-panel" style={{ padding: '1.1rem 1.4rem' }}>
                                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{m.name}</div>
                                    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.93rem' }}>{m[audience]}</p>
                                </div>
                            ))}
                        </div>

                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            The Mental Models Worth Keeping
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '2.5rem' }}>
                            {[
                                { insight: 'Never report accuracy alone on imbalanced data.', detail: 'Always accompany it with precision, recall, and F1. A classifier that ignores the minority class can achieve excellent accuracy. The confusion matrix exposes this immediately.' },
                                { insight: 'The threshold is a business decision, not a model decision.', detail: 'The model learns to rank — it outputs scores or probabilities. Where you set the threshold depends on the relative cost of false positives vs false negatives in your specific application.' },
                                { insight: 'AUC measures ranking quality, not calibration.', detail: 'A high AUC means the model ranks positives above negatives on average, but says nothing about whether probability estimates are well-calibrated. For production systems acting on probabilities, calibration matters separately.' },
                                { insight: 'Error analysis drives feature engineering.', detail: 'Plotting the normalised confusion matrix for multiclass problems shows exactly which class pairs confuse the model. That tells you where to focus preprocessing effort — not hyperparameter tuning.' },
                            ].map((item, i) => (
                                <div key={i} className="glass-panel" style={{ padding: '1.1rem 1.4rem', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                    <span style={{ color: accentColor, fontWeight: 800, fontSize: '1.1rem', minWidth: '1.5rem', paddingTop: '0.1rem' }}>{i + 1}.</span>
                                    <div>
                                        <p style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.3rem' }}>{item.insight}</p>
                                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.93rem' }}>{item.detail}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '1.5rem' }}>
                            <p style={{ color: accentColor, fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>HOML Reading Notes — Chapter 3 of 19</p>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0 }}>
                                Chapter 4 covers how models are actually trained — the Normal Equation, gradient descent variants (Batch, SGD, Mini-batch), and the regularisation techniques (Ridge, Lasso, Elastic Net) that prevent overfitting.
                            </p>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/homl-ch2-end-to-end" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ padding: '1rem' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>← Previous</div>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>Ch.2: End-to-End ML Project</div>
                                </div>
                            </Link>
                            <Link href="/knowledge/homl-ch4-training-models" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ padding: '1rem', textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Next →</div>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>Ch.4: Training Models</div>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
