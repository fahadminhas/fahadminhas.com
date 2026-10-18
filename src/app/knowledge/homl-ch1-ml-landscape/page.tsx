'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function HOMLCH1Page() {
    const { audience } = useAudience();
    const accentColor = '#10b981'; // ML green

    return (
        <div>
            {/* ── Hero ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingBottom: '3rem' }}>
                <div className="container">
                    <Link href="/knowledge" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '2rem' }}>
                        ← Back to Knowledge Hub
                    </Link>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                        <span style={{
                            display: 'inline-block', padding: '0.3rem 0.8rem', borderRadius: '99px',
                            fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em',
                            background: `${accentColor}22`, color: accentColor, border: `1px solid ${accentColor}44`
                        }}>
                            Machine Learning
                        </span>
                        <span style={{
                            display: 'inline-block', padding: '0.3rem 0.8rem', borderRadius: '99px',
                            fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em',
                            background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.08)'
                        }}>
                            HOML · Chapter 1
                        </span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>March 2026 · 14 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontSize: '3rem', fontFamily: 'var(--font-display)', lineHeight: 1.2, marginBottom: '1.5rem', maxWidth: '800px' }}>
                        The Machine Learning Landscape: A Map Before the Journey
                    </h1>

                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, maxWidth: '760px' }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.05rem' }}>
                                Machine learning is how we teach computers to learn from experience rather than spelling out every rule by hand. This article walks through what ML actually is, the different flavours it comes in, what can go wrong when building these systems, and how engineers test them before trusting them with real decisions.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.05rem' }}>
                                A structured overview of the ML landscape drawn from Géron's Hands-On ML (3rd ed.), covering the taxonomy of learning systems — supervised, unsupervised, self-supervised, reinforcement — alongside the batch/online and instance/model-based axes. Includes a curated treatment of the main failure modes (overfitting, underfitting, data quality) and validation strategies.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.05rem' }}>
                                Chapter 1 of Géron's HOML establishes the conceptual scaffolding for the entire book: the three classification axes (supervision type, learning cadence, generalisation strategy), the ML workflow (study → model selection → training → inference), the canonical failure modes (underfitting, overfitting, data pathologies), and the train/validation/test split discipline including holdout validation, cross-validation, and data mismatch handling.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Article Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* ── 1. What is ML ── */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            What Is Machine Learning, Actually?
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Traditional programming is like writing a recipe: you tell the computer exactly what to do, step by step. Machine learning flips that. Instead of writing the rules, you show the computer thousands of examples and let it figure out the rules itself. The spam filter in your email isn't running a hand-written list of banned words — it learned which patterns mean "spam" by studying millions of flagged emails over time.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                Tom Mitchell's 1997 definition remains the most precise: a program learns from <em>experience E</em> with respect to <em>task T</em> and <em>performance measure P</em> if its performance on T, as measured by P, improves with E. The key implication is that simply having more data is not machine learning. Downloading all of Wikipedia doesn't make a computer smarter at any particular task — what matters is whether performance on a defined task measurably improves as a result of exposure to that data.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                In the spam filter framing: task T = flag spam, experience E = labelled email corpus, performance measure P = classification accuracy. The training set is the experience; each instance is a sample; the model is the component that learns and makes predictions. This three-part definition immediately exposes what you need to specify before writing a single line of code.
                            </p>
                        )}

                        {/* Why use ML — callout */}
                        <div className="glass-panel" style={{ borderLeft: `4px solid ${accentColor}`, borderRadius: '8px', marginBottom: '2.5rem', padding: '1.25rem 1.5rem' }}>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0 }}>
                                <strong style={{ color: accentColor }}>The key insight on "why ML":</strong> Traditional rule-based systems require you to manually update rules every time the world changes. A spam filter built on hand-coded rules needs a human engineer every time spammers evolve their language. An ML-based filter adapts automatically — it notices that "For U" suddenly appears in flagged emails and starts catching it without human intervention. ML also unlocks problems where no algorithm is even conceivable upfront, like speech recognition or protein folding.
                            </p>
                        </div>

                        {/* ── 2. Taxonomy ── */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            The Three Axes of Classification
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Every ML system can be described along three independent axes. Importantly, these aren't mutually exclusive — a state-of-the-art spam filter might simultaneously be <em>supervised</em>, <em>online</em>, and <em>model-based</em>.
                        </p>

                        {/* Axis 1: Supervision */}
                        <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', marginBottom: '0.75rem', color: accentColor }}>
                            Axis 1 — Training Supervision
                        </h3>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Think of supervised learning as learning with an answer key — every training example comes with the correct answer labelled. Unsupervised learning is learning without one: the model has to find its own patterns. Semi-supervised is a mix: a few labelled examples, many unlabelled ones. Reinforcement learning is completely different — an agent learns by taking actions and receiving rewards or penalties, like a dog learning tricks.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                    There are five main supervision types, each suited to different problem structures:
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.85rem' }}>
                                    {[
                                        { name: 'Supervised', color: '#3b82f6', desc: 'Labelled training data. Two canonical tasks: classification (discrete output — spam/ham) and regression (continuous output — house price). Algorithms include logistic regression, SVMs, decision trees, random forests, neural networks.' },
                                        { name: 'Unsupervised', color: '#8b5cf6', desc: 'No labels. Key tasks: clustering (k-means, DBSCAN, hierarchical), dimensionality reduction (PCA, t-SNE — reduces features by merging correlated ones into composites via feature extraction), anomaly detection (isolation forest, autoencoders), and association rule learning.' },
                                        { name: 'Semi-supervised', color: '#f59e0b', desc: 'Most instances unlabelled, few labelled. Google Photos face recognition is a canonical example: clustering groups faces (unsupervised), then a single label per cluster propagates to all instances. Most algorithms here are hybrids.' },
                                        { name: 'Self-supervised', color: '#10b981', desc: 'Generates its own labels from unlabelled data — e.g., masking part of an image and training to reconstruct it. The resulting model can be fine-tuned for downstream tasks. This is the pretraining paradigm behind most modern large models. Not the same as unsupervised: it still uses labels during training, just synthetic ones.' },
                                        { name: 'Reinforcement', color: '#ef4444', desc: 'Agent observes environment, selects actions via a policy, receives rewards or penalties, updates policy. Goal: maximise cumulative reward over time. AlphaGo is the canonical example — it learned by playing millions of games against itself, not by following programmed rules.' },
                                    ].map(item => (
                                        <div key={item.name} className="glass-panel" style={{ padding: '1rem 1.25rem', borderLeft: `3px solid ${item.color}44` }}>
                                            <span style={{ color: item.color, fontWeight: 700, fontSize: '0.9rem' }}>{item.name}</span>
                                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0.35rem 0 0', fontSize: '0.95rem' }}>{item.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Axis 2: Batch vs Online */}
                        <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', marginBottom: '0.75rem', color: accentColor }}>
                            Axis 2 — Batch vs. Online Learning
                        </h3>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Batch learning is like studying hard for a single exam and then applying what you learned without studying further. Online learning is more like reading the news every day — the model keeps updating as new information arrives. The risk with online learning is that bad or deliberately manipulated data can quickly degrade your model's performance.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                <strong style={{ color: 'var(--text-primary)' }}>Batch (offline) learning</strong> trains on the full dataset at once, then freezes the model for deployment. The main risk is <em>model rot</em> (also called data drift): the world evolves but the model doesn't. Solutions involve periodic full retrains, which are resource-intensive and impractical at extreme data scales or on constrained hardware (mobile devices, Mars rovers). <strong style={{ color: 'var(--text-primary)' }}>Online learning</strong> trains incrementally on mini-batches as data arrives. The critical parameter is the <em>learning rate</em>: high → adapts fast but forgets old patterns quickly; low → stable but slow to adapt. The major operational risk is that bad input data (sensor faults, adversarial manipulation) immediately degrades live model performance — monitoring and anomaly detection on the input stream become essential.
                            </p>
                        )}

                        {audience === 'Engineer' && (
                            <div className="glass-panel" style={{ background: '#0d1117', borderRadius: '8px', marginBottom: '1.5rem', padding: '1.25rem 1.5rem' }}>
                                <p style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>Note on Terminology</p>
                                <p style={{ color: '#a3a3a3', lineHeight: 1.7, margin: 0, fontSize: '0.95rem' }}>
                                    "Online learning" is a confusing term because out-of-core learning (training on datasets too large to fit in memory by chunking them) is also done offline — it's not a live-system operation. The better mental model is <em>incremental learning</em>: the algorithm processes data in passes and updates parameters continuously, regardless of whether it's on a live stream or a chunked disk dataset.
                                </p>
                            </div>
                        )}

                        {/* Axis 3: Instance vs Model */}
                        <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', marginBottom: '0.75rem', color: accentColor }}>
                            Axis 3 — Instance-Based vs. Model-Based Generalisation
                        </h3>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2.5rem' }}>
                                Instance-based learning is like making decisions by comparing every new situation to situations you've seen before. Model-based learning is like building a mental theory and then applying that theory to new situations. Most modern ML is model-based — the model distills patterns from data into parameters, and predictions are made by running new inputs through that model.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2.5rem' }}>
                                <strong style={{ color: 'var(--text-primary)' }}>Instance-based</strong> systems memorise the training data and generalise by measuring similarity to known instances. k-Nearest Neighbours is the archetype — classification is determined by a majority vote among the k closest points in feature space. Simple, interpretable, but expensive at inference time (must compare to the full training set). <strong style={{ color: 'var(--text-primary)' }}>Model-based</strong> systems extract parameters from the training data via a training algorithm and discard the raw data at inference time. The workflow is: select model type → define a cost function (or utility function) → run a training algorithm to minimise that cost → apply the fitted model for <em>inference</em>. The Géron example — fitting a linear model of life satisfaction as a function of GDP per capita using <code style={{ background: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>sklearn.linear_model.LinearRegression</code> — is the simplest possible instantiation of this workflow.
                            </p>
                        )}

                        {/* ── 3. Main Challenges ── */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            What Can Go Wrong: The Seven Failure Modes
                        </h2>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                            Everything that can go wrong in ML falls into two buckets: <strong style={{ color: 'var(--text-primary)' }}>bad data</strong> and <strong style={{ color: 'var(--text-primary)' }}>bad algorithms</strong>. In practice, bad data is responsible for the vast majority of real-world ML failures.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            {[
                                {
                                    title: 'Insufficient Training Data',
                                    icon: '📉',
                                    content: audience === 'Layman'
                                        ? 'Most ML algorithms need thousands of examples for simple problems, millions for complex ones like speech recognition. There\'s no substitute for enough data.'
                                        : 'The Banko & Brill (2001) study showed that very different algorithms converged on near-identical performance once given enough data — suggesting that for complex tasks, corpus size matters more than algorithm choice. That said, small/medium datasets remain the norm in most real applications.',
                                },
                                {
                                    title: 'Nonrepresentative Training Data',
                                    icon: '⚖️',
                                    content: audience === 'Layman'
                                        ? 'Your training data must reflect the real world you\'re predicting. If you train a spam filter only on English emails, it will fail on non-English spam.'
                                        : 'Sampling noise (small sample → unrepresentative by chance) vs. sampling bias (flawed method → systematically unrepresentative regardless of size). The 1936 Literary Digest poll is the classic example: 2.4M responses, catastrophically wrong prediction, because the sampling frame overrepresented wealthy, Republican-leaning voters.',
                                },
                                {
                                    title: 'Poor-Quality Data',
                                    icon: '🗑️',
                                    content: audience === 'Layman'
                                        ? '"Garbage in, garbage out." Errors, typos, and missing values in your training data make it much harder for the model to find real patterns.'
                                        : 'Handling strategies: discard or manually fix clear outliers; for missing features, either drop the attribute, drop affected instances, impute (e.g., median fill), or train two models — one with and one without the feature. Most production data pipelines spend more time here than anywhere else.',
                                },
                                {
                                    title: 'Irrelevant Features',
                                    icon: '🔎',
                                    content: audience === 'Layman'
                                        ? 'The model needs the right inputs. Feeding it irrelevant information is like trying to predict tomorrow\'s weather using stock prices.'
                                        : 'Feature engineering: feature selection (choose the most predictive subset), feature extraction (combine correlated features — e.g. mileage + age → "wear and tear" via dimensionality reduction), and creating new features from external data. The quality of features often dominates the choice of algorithm.',
                                },
                                {
                                    title: 'Overfitting',
                                    icon: '📈',
                                    content: audience === 'Layman'
                                        ? 'The model memorises the training data instead of learning general rules. Like a student who memorises past exam answers but can\'t apply the concepts to new questions.'
                                        : 'Model is too complex relative to training data size/noisiness. It fits the noise, not the signal. Solutions: simpler model (fewer parameters), more training data, noise reduction, or regularisation — constraining parameters to reduce degrees of freedom. The regularisation amount is controlled by a hyperparameter set before training.',
                                },
                                {
                                    title: 'Underfitting',
                                    icon: '📊',
                                    content: audience === 'Layman'
                                        ? 'The model is too simple to capture the real patterns. Like trying to draw a straight line through data that curves.'
                                        : 'Model is too constrained to represent the underlying structure. Solutions: more powerful model (more parameters), better features (feature engineering), or reduce regularisation. Underfitting is generally easier to diagnose than overfitting — training error is already high.',
                                },
                                {
                                    title: 'Data Mismatch',
                                    icon: '🔀',
                                    content: audience === 'Layman'
                                        ? 'When your training data looks different from your real-world data. Imagine training a plant classifier on professional studio photos, then deploying it to identify plants from blurry phone camera photos.'
                                        : 'When training data is easy to obtain but not representative of production data (e.g., web images vs. mobile app photos). Solution: reserve a train-dev set from the same distribution as training data. If model performs well on train-dev but poorly on validation, it\'s overfitting. If it performs poorly on train-dev, the gap is data mismatch — the model never saw production-like data during training.',
                                },
                            ].map(item => (
                                <div key={item.title} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{item.title}</span>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.93rem' }}>{item.content}</p>
                                </div>
                            ))}
                        </div>

                        {/* Overfitting insight callout */}
                        {audience === 'Engineer' && (
                            <div className="glass-panel" style={{ borderLeft: `4px solid #ef4444`, borderRadius: '8px', marginBottom: '2.5rem', padding: '1.25rem 1.5rem' }}>
                                <p style={{ color: '#ef4444', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>On Regularisation</p>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0, fontSize: '0.95rem' }}>
                                    Regularisation constrains model parameters during training. In the linear model example (<code style={{ background: 'rgba(255,255,255,0.08)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>life_satisfaction = θ₀ + θ₁ × GDP</code>), forcing θ₁ toward zero reduces the slope's degrees of freedom. The <em>hyperparameter</em> controlling regularisation strength is set before training and remains fixed during it — it is a parameter of the learning algorithm, not of the model. Tuning hyperparameters is one of the primary activities in applied ML.
                                </p>
                            </div>
                        )}

                        {/* ── 4. Testing & Validation ── */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            Testing and Validating: Don't Trust a Model You Haven't Challenged
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                You wouldn't trust a student who only practised on past exam papers and never tried new questions. The same logic applies to ML models. The standard practice is to hold back some data during training — a "test set" — and only evaluate on it once, at the very end. This gives you an honest estimate of how the model will perform on data it's never seen.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Training error tells you how well the model fits known data. What you actually care about is <em>generalisation error</em> (out-of-sample error) — performance on new instances. The canonical split is 80% training / 20% test. If training error is low but generalisation error is high, the model is overfitting. The test set is sacred: evaluate on it only once, after all decisions are made.
                            </p>
                        )}

                        {audience !== 'Layman' && (
                            <>
                                <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)', marginBottom: '0.75rem', color: accentColor }}>
                                    The Validation Set Trap
                                </h3>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                    If you use the test set to choose between models or tune hyperparameters, you've leaked information — you've adapted your model to that particular set, so its error estimate is no longer honest. The solution is <strong style={{ color: 'var(--text-primary)' }}>holdout validation</strong>: carve a <em>validation set</em> (also called dev set) from the training data. Train multiple candidate models on the reduced training set, pick the best on the validation set, retrain that model on the full training set (training + validation), then evaluate once on the test set.
                                </p>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                    If your validation set is too small, model selection is noisy. If too large, your reduced training set is too small to properly train candidates (like selecting a marathon runner based on sprint times). The solution is <strong style={{ color: 'var(--text-primary)' }}>cross-validation</strong>: split training data into k folds, train k models each using k-1 folds and validating on the remainder, then average performance across folds. More accurate, but k× the training cost.
                                </p>
                            </>
                        )}

                        {audience === 'Engineer' && (
                            <div className="glass-panel" style={{ background: '#0d1117', borderRadius: '8px', marginBottom: '2.5rem' }}>
                                <p style={{ color: '#94a3b8', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>The Three-Set Protocol</p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: '1px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
                                    {[
                                        { set: 'Training Set', role: 'Fit model parameters', note: '~70–80% of data' },
                                        { set: 'Validation Set', role: 'Select model & tune hyperparameters', note: '~10–15% of data' },
                                        { set: 'Test Set', role: 'Final unbiased evaluation', note: 'Touch once, at the end' },
                                    ].map(row => (
                                        <div key={row.set} style={{ background: '#0d1117', padding: '1rem' }}>
                                            <p style={{ color: accentColor, fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.3rem' }}>{row.set}</p>
                                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '0.25rem' }}>{row.role}</p>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{row.note}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ── 5. Key Takeaways ── */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                            The Mental Models Worth Keeping
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '2.5rem' }}>
                            {[
                                {
                                    insight: 'ML isn\'t magic — it\'s optimisation.',
                                    detail: 'Every ML system is fundamentally searching for parameter values that minimise a cost function on a training dataset, then hoping those parameters generalise. Everything else is scaffolding around this core loop.',
                                },
                                {
                                    insight: 'Data quality beats algorithm sophistication.',
                                    detail: 'The Banko & Brill finding — that diverse algorithms converge once given enough data — is humbling. In most projects, cleaning and curating the training data returns more than swapping a random forest for a gradient boosted tree.',
                                },
                                {
                                    insight: 'Overfitting is about complexity relative to data, not complexity in absolute terms.',
                                    detail: 'A high-degree polynomial is not inherently bad. It\'s bad when the training set is too small or too noisy to support that many parameters. More data or stronger regularisation can make the same model safe.',
                                },
                                {
                                    insight: 'The test set is a one-shot instrument.',
                                    detail: 'Every time you look at test set performance and change something, you contaminate it. The test set estimates generalisation error only if the model has never been adapted to it, directly or indirectly.',
                                },
                                {
                                    insight: 'Your categories are not the data\'s categories.',
                                    detail: 'The data you can get for training is rarely perfectly representative of the production distribution. This gap — data mismatch — is a distinct failure mode from overfitting and requires its own mitigation strategy.',
                                },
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

                        {/* ── Series Note ── */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                            <p style={{ color: accentColor, fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
                                HOML Reading Notes — Chapter 1 of 19
                            </p>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0 }}>
                                This is the first article in a chapter-by-chapter reading companion for Aurélien Géron's <em>Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow</em> (3rd Edition). Each article distils the key insights, mental models, and practical patterns from each chapter. Chapter 2 will cover the end-to-end ML project workflow — from data sourcing and exploratory analysis through model selection, fine-tuning, and deployment.
                            </p>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
