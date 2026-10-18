'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function Ch4TrainingModels() {
    const { audience } = useAudience();
    const accentColor = '#10b981';

    const gradientMethods = [
        {
            name: 'Batch GD',
            update: 'θ ← θ − η · (2/m) Xᵀ(Xθ−y)',
            speed: 'Slow per step (full dataset)',
            convergence: 'Smooth, guaranteed convex',
            memory: 'O(m·n)',
            best: 'Small–medium datasets, precise minimum',
        },
        {
            name: 'Stochastic GD',
            update: 'θ ← θ − η · 2xᵢᵀ(xᵢθ−yᵢ)',
            speed: 'Very fast per step',
            convergence: 'Noisy, escapes local minima',
            memory: 'O(1)',
            best: 'Large datasets, online learning',
        },
        {
            name: 'Mini-batch GD',
            update: 'θ ← θ − η · (2/b) Xbᵀ(Xbθ−y)',
            speed: 'Fast, GPU-friendly',
            convergence: 'Balanced noise/stability',
            memory: 'O(b·n)',
            best: 'Default choice in practice',
        },
    ];

    const regularisers = [
        {
            name: 'Ridge (L2)',
            penalty: 'α Σθⱼ²',
            effect: 'Shrinks all weights smoothly toward zero; never exactly zero',
            hyperparams: 'α (strength)',
            note: 'Default go-to; differentiable everywhere',
        },
        {
            name: 'Lasso (L1)',
            penalty: 'α Σ|θⱼ|',
            effect: 'Drives some weights to exactly zero → automatic feature selection',
            hyperparams: 'α (strength)',
            note: 'Prefer when many features are irrelevant',
        },
        {
            name: 'Elastic Net',
            penalty: 'r·α Σ|θⱼ| + (1−r)·α Σθⱼ²',
            effect: 'Hybrid: some sparsity + groups correlated features',
            hyperparams: 'α, mix ratio r',
            note: 'Safer than pure Lasso with correlated features',
        },
        {
            name: 'Early Stopping',
            penalty: '— (implicit)',
            effect: 'Halt training when val error stops improving',
            hyperparams: 'patience / tolerance',
            note: 'Free regularisation; restore best weights on stop',
        },
    ];

    const mentalModels = [
        { num: '01', title: 'Normal Equation = one-shot solve', body: 'No iterations, no learning rate, just matrix algebra. Fast if n < ~100k features; memory-bound beyond that.' },
        { num: '02', title: 'Gradient Descent flavours trade speed vs noise', body: 'Batch is precise but slow. SGD is noisy but fast. Mini-batch is the Goldilocks default — use it.' },
        { num: '03', title: 'Learning rate is everything in SGD', body: 'Too high → diverge. Too low → glacial. Use a schedule: high early, decay later.' },
        { num: '04', title: 'Bias–variance is the fundamental tension', body: 'Underfitting = high bias (model too simple). Overfitting = high variance (model too complex). Regularisation buys variance reduction at the cost of a little bias.' },
        { num: '05', title: 'Ridge for shrinkage, Lasso for sparsity', body: 'If you have 200 features and suspect only 20 matter, Lasso will zero out the rest automatically. Otherwise Ridge or Elastic Net.' },
        { num: '06', title: 'Logistic regression outputs probability, not class', body: 'The sigmoid maps any real number to (0,1). Threshold at 0.5 by default, but you can tune the threshold separately from the model.' },
        { num: '07', title: 'Softmax extends logistic to K classes', body: 'Each class gets its own score vector; softmax normalises to a probability distribution. Trained with cross-entropy loss.' },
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
                            HOML · Ch.4
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>April 2026</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>·</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>17 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Training Models: From Normal Equations to Regularised Regression
                    </h1>

                    {/* Lead paragraph */}
                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Two roads lead to a trained model. The first is pure maths — solve one equation and you're done, no iteration needed. The second is gradient descent, a patient hiker who always steps downhill until they reach the valley floor. Chapter 4 walks through both, then adds elastic bands (regularisation) to stop the hiker from wandering too far.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Chapter 4 distils the closed-form Normal Equation (θ̂ = (XᵀX)⁻¹Xᵀy), three gradient descent variants (Batch / SGD / Mini-batch), Polynomial Regression and the bias–variance trade-off, four regularisation techniques (Ridge, Lasso, Elastic Net, Early Stopping), and the leap from linear to Logistic and Softmax classification. A dense but foundational chapter.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Normal Equation θ̂=(XᵀX)⁻¹Xᵀy is O(n²·⁴) — switch to SVD-based pseudo-inverse for stability. Batch GD O(m·n) per epoch; SGD O(1); Mini-batch O(b·n). Learning-rate schedules: power_t or exponential decay. Polynomial features blow up as O(nᵈ) — use Pipeline+PolynomialFeatures. Ridge (L2) closed-form exists; Lasso (L1) needs coordinate descent. Logistic cross-entropy convex, no local minima. Softmax uses one-vs-rest or multinomial solver.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. Linear Regression: two paths */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Linear Regression: Two Paths to the Same Answer
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Imagine fitting a line through a scatter of points. One approach asks: "What's the mathematically perfect answer?" A clever formula (the Normal Equation) hands it back instantly. The other approach starts with a random line and nudges it thousands of times until it fits. Both land at the same destination; which road you take depends on how many points and features you have.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Linear Regression seeks θ that minimises MSE(θ) = (1/m) Σ(θᵀxᵢ−yᵢ)². The Normal Equation delivers the global optimum in a single step: <strong style={{ color: 'var(--text-primary)' }}>θ̂ = (XᵀX)⁻¹Xᵀy</strong>. In Scikit-Learn this is computed via the Moore–Penrose pseudo-inverse (SVD-based, numerically stable). Gradient descent approaches the same minimum iteratively using the gradient ∇ₜMSE(θ) = (2/m) Xᵀ(Xθ−y).
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>np.linalg.pinv(X_b).dot(y)</code> computes the pseudo-inverse directly. Complexity: O(n²·⁴) for matrix inversion — prohibitive when n &gt; ~100k features. For large n, prefer SGD or mini-batch GD. Scikit-Learn's <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>LinearRegression</code> uses LAPACK's SVD solver; <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>SGDRegressor</code> for online/large-scale.
                            </p>
                        )}

                        {/* 2. Gradient Descent comparison */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Gradient Descent: Three Flavours
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Picture hiking down a foggy mountain. Batch GD looks at every single step before moving — safe but slow. Stochastic GD picks a random foothold and leaps, bouncing around but covering ground fast. Mini-batch splits the difference: look at a small patch before each step. The learning rate is your stride length — too long and you overshoot the valley; too short and you'll never arrive.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                All three variants follow θ ← θ − η·∇θ, differing only in which data they use to estimate the gradient. The learning rate η drives convergence: a learning schedule (e.g. η(t) = η₀/(1 + decay·t)) helps SGD converge without manually tuning a fixed rate.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                            {gradientMethods.map((m) => (
                                <div key={m.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--text-primary)', margin: 0 }}>{m.name}</h3>
                                        <span style={{ background: `${accentColor}20`, color: accentColor, padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'monospace' }}>{m.update}</span>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem 1rem' }}>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Speed:</strong> {m.speed}</p>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Memory:</strong> {m.memory}</p>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem', gridColumn: '1/-1' }}><strong style={{ color: 'var(--text-secondary)' }}>Convergence:</strong> {m.convergence}</p>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem', gridColumn: '1/-1' }}><strong style={{ color: 'var(--text-secondary)' }}>Best for:</strong> {m.best}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 3. Polynomial Regression & Bias-Variance */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Polynomial Regression & the Bias–Variance Trade-off
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Sometimes a straight line just won't do. Polynomial regression bends it — add x², x³, and suddenly curves become possible. The catch: the more you bend, the more the model memorises the training data instead of learning the underlying pattern. The bias–variance trade-off is the name for this tension: too simple and you miss the signal (underfitting); too complex and you chase every point of noise (overfitting).
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Polynomial Regression adds engineered features (x, x², …, xᵈ) then applies standard Linear Regression. Model complexity is proxied by degree d. Learning curves — plotting training vs. validation MSE against training set size — diagnose bias (curves plateau high) vs. variance (large gap between curves). Regularisation is the primary tool for shifting the trade-off.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Use <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>Pipeline([('poly', PolynomialFeatures(degree=d, include_bias=False)), ('lin', LinearRegression())])</code>. Feature count explodes as O(n+d choose d) ≈ nᵈ/d! — beware for large n or d. Cross-validation learning curves: high bias → train/val both high; high variance → large train-val gap. Model error = Bias² + Variance + Irreducible.
                            </p>
                        )}

                        {/* Bias-variance visual cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            <div className="glass-panel" style={{ borderColor: '#ef444433', background: '#ef444408' }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: '#ef4444', marginBottom: '0.5rem' }}>High Bias (Underfitting)</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>Training error ≈ Validation error, both high. Model too simple to capture the signal. Fix: increase complexity or add features.</p>
                            </div>
                            <div className="glass-panel" style={{ borderColor: '#f59e0b33', background: '#f59e0b08' }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: '#f59e0b', marginBottom: '0.5rem' }}>High Variance (Overfitting)</h3>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>Training error low, Validation error high — large gap. Model memorises training noise. Fix: regularise, get more data, or simplify.</p>
                            </div>
                        </div>

                        {/* 4. Regularisation */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Regularisation: Taming the Model
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Regularisation is an elastic band attached to each weight, pulling it back toward zero. If a weight wants to grow huge (overfitting), the band resists. Ridge gives every weight a gentle tug. Lasso is harsher — it will literally set less-useful weights to zero, acting like a feature selector. Elastic Net combines both. Early Stopping simply watches the model on a held-out set and stops training the moment it starts memorising.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                All four techniques constrain model complexity during training. Ridge and Lasso add a penalty term to the cost function; Elastic Net blends them; Early Stopping uses validation performance as an implicit regulariser. Always scale features before applying regularised models (the penalty is magnitude-dependent).
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                            {regularisers.map((r) => (
                                <div key={r.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>{r.name}</h3>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'monospace' }}>Penalty: {r.penalty}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.35rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{r.effect}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Key params:</strong> {r.hyperparams} — {r.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* 5. Logistic & Softmax */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Logistic Regression & Softmax
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Logistic Regression hijacks the linear machinery and uses a sigmoid function to squash its output between 0 and 1 — now it's outputting probabilities. "Is this email spam?" becomes a number like 0.87 (87% chance of spam). Softmax extends this to multiple classes: each class gets a score and they're all normalised to a probability distribution. The training algorithm maximises the probability of correct answers, a process called minimising cross-entropy loss.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Logistic Regression estimates p̂ = σ(θᵀx) where σ is the sigmoid. Training minimises binary cross-entropy: J(θ) = −(1/m) Σ[yᵢ log(p̂ᵢ) + (1−yᵢ) log(1−p̂ᵢ)]. This is convex — gradient descent finds the global minimum. Softmax generalises to K classes with score sₖ(x) = θₖᵀx and probability p̂ₖ = exp(sₖ)/Σexp(sⱼ). Training uses cross-entropy and can be multiclass or one-vs-rest.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Sklearn's <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>LogisticRegression(C=1/α)</code> — note C is the inverse of regularisation strength. Solver options: liblinear (L1/L2, small data), lbfgs (L2, fast), saga (all penalties, large data). For multiclass: <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>multi_class='multinomial'</code> (Softmax) vs <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>'ovr'</code> (one-vs-rest). Predict probabilities with <code style={{ background: 'var(--bg-secondary)', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.88rem' }}>predict_proba()</code>.
                            </p>
                        )}

                        {/* Sigmoid/Softmax formula cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem', marginTop: '1.5rem' }}>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: accentColor, marginBottom: '0.5rem' }}>Sigmoid (Binary)</h3>
                                <p style={{ fontFamily: 'monospace', color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>σ(t) = 1 / (1 + e⁻ᵗ)</p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>Output ∈ (0,1). Threshold at 0.5 by default; tune separately for precision/recall balance.</p>
                            </div>
                            <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: accentColor, marginBottom: '0.5rem' }}>Softmax (Multi-class)</h3>
                                <p style={{ fontFamily: 'monospace', color: 'var(--text-primary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>p̂ₖ = exp(sₖ) / Σⱼ exp(sⱼ)</p>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>Probabilities sum to 1. Cross-entropy loss = −Σₖ yₖ log(p̂ₖ). Mutually exclusive classes only.</p>
                            </div>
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
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the HOML series.</strong> These notes distil <em>Hands-On Machine Learning with Scikit-Learn, Keras &amp; TensorFlow</em> (3rd ed.) by Aurélien Géron. Chapter 4 lays the mathematical groundwork that powers every supervised model in later chapters.
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/homl-ch3-classification" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Previous</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.3 Classification</p>
                                </div>
                            </Link>
                            <Link href="/knowledge/homl-ch5-svm" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'right' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>Next →</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.5 Support Vector Machines</p>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
