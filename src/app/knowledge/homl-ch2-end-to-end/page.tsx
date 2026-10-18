'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

const ML_GREEN = '#10b981';

// ─── Audience-aware intro ──────────────────────────────────────────────────────

const INTRO = {
    Layman: `What does it actually look like to build a machine learning model from scratch? Not the theory — the real work. This article walks through the complete journey: starting with a business problem, wrangling raw data, cleaning it up, training several models, and ultimately deploying a working prediction system. The example uses housing prices in California, but the lessons apply to virtually any prediction problem you'll encounter.`,
    Reviewer: `Chapter 2 of Géron's Hands-On ML is the book's centrepiece: a full end-to-end walkthrough of a supervised regression problem using the California Housing dataset. This article distils the workflow into the decisions that actually matter — from problem framing and sampling strategy through preprocessing pipeline design, model selection, and hyperparameter optimisation — foregrounding the "why" behind each step rather than restating the code.`,
    Engineer: `A structured treatment of the canonical ML project lifecycle: problem framing → stratified sampling → EDA with correlation analysis and feature engineering → Scikit-Learn Pipeline/ColumnTransformer composition → LinearRegression / DecisionTreeRegressor / RandomForestRegressor benchmarking via k-fold cross-validation → GridSearchCV / RandomizedSearchCV fine-tuning → confidence-interval test-set evaluation → joblib serialisation for production deployment.`,
};

// ─── Step data ─────────────────────────────────────────────────────────────────

const STEPS = [
    {
        num: '01',
        title: 'Frame the Problem',
        icon: '🎯',
        Layman: 'Before writing a single line of code, figure out why you\'re building the model. Who will use its output? What decisions will it inform? A wrong answer here wastes months of work.',
        Reviewer: 'The framing phase establishes the problem type (supervised multivariate univariate regression), the performance metric (RMSE vs MAE trade-off depending on outlier prevalence), and critically, what the downstream system actually needs — prices, not price categories.',
        Engineer: 'Key decisions: supervised learning confirmed by labeled examples; multivariate (10 features) univariate (single target) regression; batch learning viable since data fits in memory; RMSE preferred over MAE for bell-curved error distributions because higher norm index penalises large outliers more.',
    },
    {
        num: '02',
        title: 'Get & Split the Data',
        icon: '📦',
        Layman: 'You need to set some data aside before you look at it — your "test set" — so you have untouched data to honestly measure your final model. Peeking at it beforehand gives you a false sense of accuracy.',
        Reviewer: 'This step establishes the data snooping bias problem. Simple random sampling risks a skewed test set; stratified sampling on income category (a strong predictor) ensures proportional representation across strata, reducing test set sampling error from up to 6.45% to under 0.36% per category.',
        Engineer: 'Hash-based stable splits prevent data leakage across dataset refreshes. StratifiedShuffleSplit or train_test_split(stratify=...) on pd.cut(median_income, bins=[0,1.5,3,4.5,6,inf]) creates 5 income strata with sufficient instances per stratum. The income_cat column is then dropped, restoring the original schema.',
    },
    {
        num: '03',
        title: 'Explore the Data',
        icon: '🔍',
        Layman: 'Before building anything, you study the data like a detective. Where are prices highest? What patterns exist? You\'re looking for clues about what actually predicts housing prices.',
        Reviewer: 'EDA proceeds in three phases: geographic visualisation (population-weighted scatter confirms coastal/urban price concentration), correlation analysis via Pearson r (median_income leads at 0.688, latitude is negative), and attribute combination experiments revealing that derived ratios like bedrooms_ratio (-0.256) outperform their raw components.',
        Engineer: 'corr() reveals median_income (r=0.688) as dominant signal. Scatter matrix on [median_income, total_rooms, housing_median_age] confirms nonlinear price cap artefacts at $500K. Engineered features: rooms_per_house (r=0.144), bedrooms_ratio (r=-0.256), people_per_house (r=-0.038) — bedrooms_ratio improves on total_bedrooms by a factor of ~5 in correlation strength.',
    },
    {
        num: '04',
        title: 'Prepare the Data',
        icon: '🔧',
        Layman: 'Raw data is always messy — missing values, text categories, numbers at wildly different scales. This step cleans everything up and converts it into a form that a machine learning algorithm can actually learn from.',
        Reviewer: 'Data preparation is the most labour-intensive phase, consisting of imputation (median strategy for total_bedrooms), categorical encoding (OneHotEncoder for ocean_proximity to avoid ordinal ordering artefacts), feature scaling (StandardScaler preferred over MinMaxScaler for robustness to outliers), and distributional shaping (log transforms for heavy-tailed features like population).',
        Engineer: 'Pipeline architecture: SimpleImputer(strategy="median") → FunctionTransformer(np.log) for log_pipeline; ratio_pipeline() computes bedrooms_ratio / rooms_per_house / people_per_house via column division; ClusterSimilarity(n_clusters=10) applies KMeans then RBF kernel to lat/lon for geographic cluster features. ColumnTransformer unifies all pipelines → 24 output features including 5 one-hot ocean proximity columns and 10 cluster similarity scores.',
    },
    {
        num: '05',
        title: 'Train & Evaluate Models',
        icon: '🧠',
        Layman: 'This is where you actually teach the model. You try different algorithms — from simple ones to complex ones — and measure how wrong they are on data they haven\'t seen. Zero error on training data is a red flag, not a good sign.',
        Reviewer: 'The model selection phase reveals classical underfitting/overfitting trade-offs in practice. LinearRegression achieves RMSE ~68,688 (underfitting). DecisionTreeRegressor scores RMSE=0 on training but ~66,868 on 10-fold CV (severe overfitting). RandomForestRegressor achieves CV RMSE ~47,019 — significantly better, but training RMSE of ~17,474 still signals overfitting room.',
        Engineer: 'k-fold CV (k=10) via cross_val_score(scoring="neg_root_mean_squared_error"): LinearRegression μ=69,858 σ=4,182; DecisionTree μ=66,868 σ=2,061; RandomForest μ=47,019 σ=1,034. Training RMSE of 17,474 for RandomForest confirms variance problem — model needs regularisation (reduce max_depth, min_samples_leaf) or more training data.',
    },
    {
        num: '06',
        title: 'Fine-Tune the Model',
        icon: '⚙️',
        Layman: 'Every model has knobs you can adjust. This step systematically tries different combinations of those settings to squeeze out the best performance — the difference between a good model and a great one.',
        Reviewer: 'Fine-tuning operates on two levels: hyperparameter search (GridSearchCV exhaustively evaluates named combinations; RandomizedSearchCV samples from distributions, preferred when the space is large) and ensemble analysis (inspecting feature importances reveals that log__median_income dominates at 0.187, while cat__ocean_proximity_ISLAND is effectively noise at 7e-5).',
        Engineer: 'GridSearchCV with param_grid over preprocessing__geo__n_clusters ∈ {5,8,10,15} × random_forest__max_features ∈ {4,6,8,10} (15 combinations × 3-fold CV = 45 training rounds). Best params: n_clusters=15, max_features=6 → mean test RMSE=44,042. RandomizedSearchCV scales to larger spaces via randint distributions. Feature importance introspection justifies removing less informative categories.',
    },
    {
        num: '07',
        title: 'Evaluate on the Test Set',
        icon: '✅',
        Layman: 'After all the tuning, you run your model on the data it has never touched. This gives you an honest measurement of how it will perform in the real world — and you resist the temptation to change anything based on what you see.',
        Reviewer: 'Final test RMSE=41,424, within the 95% bootstrap confidence interval of [39,574; 43,780]. The test score being lower than the CV score is a healthy sign — no overfitting to the validation set. The key discipline: never tune hyperparameters after seeing the test result, as any "improvements" would be specific to this test set and unlikely to generalise.',
        Engineer: 'final_predictions = final_model.predict(X_test); final_rmse = root_mean_squared_error(y_test, final_predictions) → 41,424. scipy.stats.bootstrap on squared_errors yields 95% CI [39,574; 43,780]. This CI is essential for launch decisions: a point estimate alone cannot distinguish a genuinely better model from measurement noise.',
    },
    {
        num: '08',
        title: 'Launch, Monitor & Maintain',
        icon: '🚀',
        Layman: 'Shipping the model is not the end — it\'s the beginning. Real-world data changes over time, and a model trained on last year\'s data can silently become inaccurate. You need alerts, regular retraining, and backups.',
        Reviewer: 'Production deployment involves serialisation (joblib.dump/load), serving strategy (local API vs. cloud web service via Vertex AI), and ongoing monitoring. Model rot — the gradual performance decay as the world drifts from training conditions — is the most insidious production failure mode, often undetectable without downstream metric monitoring or periodic human evaluation.',
        Engineer: 'Deployment: joblib.dump(final_model, "model.pkl"); load with custom classes (ClusterSimilarity, ratio functions) in scope. REST API via Flask/FastAPI or Vertex AI with JSON request/response. Monitoring: downstream metric proxies (e.g., investment performance as a signal for pricing quality); input data drift detection (μ/σ shifts, new categories); automated weekly retraining pipeline with performance gating before production swap.',
    },
];

// ─── Insight cards ─────────────────────────────────────────────────────────────

type Insight = { icon: string; title: string; body: string };

const INSIGHTS: Insight[] = [
    {
        icon: '🎓',
        title: 'Most ML work isn\'t modelling',
        body: 'The pipeline, imputation, encoding, scaling, and feature engineering dwarfs the model training step. A rough model with clean data beats a sophisticated model with dirty data.',
    },
    {
        icon: '📊',
        title: 'RMSE vs MAE: pick your outlier tolerance',
        body: 'RMSE (L2 norm) punishes large errors heavily; MAE (L1 norm) treats all errors equally. For bell-shaped distributions, RMSE is preferred. In outlier-heavy data, MAE is more robust.',
    },
    {
        icon: '🎯',
        title: 'Stratify on what matters',
        body: 'Random sampling risks a skewed test set. Stratify on the most predictive continuous variable (income category here) to guarantee proportional representation across strata.',
    },
    {
        icon: '🔄',
        title: 'Zero training error is a warning sign',
        body: 'The DecisionTree scored RMSE=0 on training data — which looks perfect but means it memorised, not learned. Cross-validation exposes this: the same model scored ~67K on unseen folds.',
    },
    {
        icon: '🧩',
        title: 'Engineer before you model',
        body: 'bedrooms_ratio (total_bedrooms / total_rooms) correlated at r=-0.256 with price — far stronger than either raw component. Domain-informed feature combinations often matter more than algorithm choice.',
    },
    {
        icon: '📐',
        title: 'Confidence intervals beat point estimates',
        body: 'A final RMSE of 41,424 sounds precise, but the 95% CI [39,574; 43,780] is what actually informs a launch decision. Point estimates hide the uncertainty that matters for risk management.',
    },
];

// ─── Model comparison table ────────────────────────────────────────────────────

type ModelRow = { model: string; trainRMSE: string; cvRMSE: string; verdict: string; color: string };

const MODELS: ModelRow[] = [
    { model: 'Linear Regression', trainRMSE: '~68,688', cvRMSE: '~69,858 ± 4,182', verdict: 'Underfitting', color: '#ef4444' },
    { model: 'Decision Tree', trainRMSE: '0 (!)', cvRMSE: '~66,868 ± 2,061', verdict: 'Severe overfitting', color: '#f59e0b' },
    { model: 'Random Forest', trainRMSE: '~17,474', cvRMSE: '~47,019 ± 1,034', verdict: 'Best so far (some overfitting)', color: ML_GREEN },
    { model: 'Random Forest (tuned)', trainRMSE: '—', cvRMSE: '~44,042', verdict: 'Final model', color: '#3b82f6' },
];

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function HomlCh2Page() {
    const { audience } = useAudience();
    const [activeStep, setActiveStep] = useState<number | null>(null);

    return (
        <div>
            {/* ── Hero ── */}
            <section style={{ background: 'var(--bg-secondary)', padding: '5rem 0 3rem' }}>
                <div className="container">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                        <Link href="/knowledge" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textDecoration: 'none' }}>
                            ← Knowledge Hub
                        </Link>
                        <span style={{ color: 'var(--text-muted)' }}>·</span>
                        <span style={{
                            display: 'inline-block', padding: '0.3rem 0.8rem',
                            borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700,
                            textTransform: 'uppercase', letterSpacing: '0.06em',
                            background: `${ML_GREEN}22`, color: ML_GREEN,
                            border: `1px solid ${ML_GREEN}44`,
                        }}>
                            HOML · Ch.2
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>March 2026 · 16 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontSize: '3.2rem', lineHeight: 1.15, marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        From Raw Data to Deployed Model:<br />
                        <span style={{ color: ML_GREEN }}>The End-to-End ML Playbook</span>
                    </h1>

                    <p style={{ color: 'var(--text-secondary)', maxWidth: '720px', fontSize: '1.1rem', lineHeight: 1.75 }}>
                        {INTRO[audience]}
                    </p>

                    <div style={{
                        marginTop: '2rem', padding: '1rem 1.5rem',
                        background: `${ML_GREEN}10`, border: `1px solid ${ML_GREEN}33`,
                        borderRadius: '12px', display: 'inline-block',
                    }}>
                        <span style={{ color: ML_GREEN, fontWeight: 600, fontSize: '0.9rem' }}>
                            📖 Part of the HOML Reading Series
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            {' '}— Notes from Géron's Hands-On ML, 3rd ed.{' '}
                        </span>
                        <Link href="/knowledge/homl-ch1-ml-landscape" style={{ color: ML_GREEN, fontSize: '0.9rem', fontWeight: 600 }}>
                            ← Ch.1: The ML Landscape
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── 8-Step pipeline visual ── */}
            <section className="section" style={{ paddingTop: '4rem', paddingBottom: '2rem' }}>
                <div className="container">
                    <span style={{ color: ML_GREEN, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
                        The Full Workflow
                    </span>
                    <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', margin: '0.5rem 0 0.75rem' }}>
                        Eight Steps, One Working System
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '640px', marginBottom: '2.5rem', lineHeight: 1.7 }}>
                        Every ML project — regardless of domain or algorithm — follows this cycle. Click any step to expand its explanation for your current view mode.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {STEPS.map((step, i) => {
                            const open = activeStep === i;
                            return (
                                <div
                                    key={step.num}
                                    className="glass-panel"
                                    style={{
                                        padding: '0',
                                        overflow: 'hidden',
                                        borderColor: open ? `${ML_GREEN}55` : 'var(--glass-border)',
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                    <button
                                        onClick={() => setActiveStep(open ? null : i)}
                                        style={{
                                            width: '100%', textAlign: 'left',
                                            padding: '1.25rem 1.5rem',
                                            background: 'transparent', border: 'none',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', gap: '1rem',
                                        }}
                                    >
                                        <span style={{
                                            minWidth: '2.5rem', height: '2.5rem',
                                            borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            background: open ? `${ML_GREEN}22` : 'rgba(255,255,255,0.05)',
                                            color: open ? ML_GREEN : 'var(--text-muted)',
                                            fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em',
                                            transition: 'all 0.2s ease',
                                        }}>
                                            {step.num}
                                        </span>
                                        <span style={{ fontSize: '1.1rem' }}>{step.icon}</span>
                                        <span style={{
                                            fontWeight: 700, fontSize: '1rem',
                                            fontFamily: 'var(--font-display)',
                                            color: open ? ML_GREEN : 'var(--text-primary)',
                                            flex: 1,
                                            transition: 'color 0.2s ease',
                                        }}>
                                            {step.title}
                                        </span>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                                            {open ? '▲' : '▼'}
                                        </span>
                                    </button>
                                    {open && (
                                        <div style={{
                                            padding: '0 1.5rem 1.5rem',
                                            borderTop: `1px solid ${ML_GREEN}22`,
                                            paddingTop: '1.25rem',
                                        }}>
                                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                                {step[audience]}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── Model comparison table ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingTop: '4rem', paddingBottom: '4rem' }}>
                <div className="container">
                    <span style={{ color: ML_GREEN, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
                        Model Benchmarks
                    </span>
                    <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', margin: '0.5rem 0 0.75rem' }}>
                        How the Models Compare
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '640px', marginBottom: '2rem', lineHeight: 1.7 }}>
                        Training RMSE vs. cross-validation RMSE tells the real story. A model can look perfect on training data while failing badly on new examples — this gap is the overfitting signal.
                    </p>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '520px' }}>
                            <thead>
                                <tr style={{ borderBottom: `2px solid ${ML_GREEN}33` }}>
                                    {['Model', 'Train RMSE', 'CV RMSE (10-fold)', 'Diagnosis'].map(h => (
                                        <th key={h} style={{
                                            padding: '0.75rem 1rem', textAlign: 'left',
                                            fontSize: '0.8rem', fontWeight: 700,
                                            textTransform: 'uppercase', letterSpacing: '0.05em',
                                            color: 'var(--text-muted)',
                                        }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {MODELS.map((row, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                        <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{row.model}</td>
                                        <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontFamily: 'monospace', fontSize: '0.9rem' }}>{row.trainRMSE}</td>
                                        <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontFamily: 'monospace', fontSize: '0.9rem' }}>{row.cvRMSE}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-block', padding: '0.25rem 0.6rem',
                                                borderRadius: '99px', fontSize: '0.78rem', fontWeight: 600,
                                                background: `${row.color}18`, color: row.color,
                                                border: `1px solid ${row.color}33`,
                                            }}>
                                                {row.verdict}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '1rem' }}>
                        All RMSE values in USD. Lower is better. CV scores averaged over 10 non-overlapping folds.
                    </p>
                </div>
            </section>

            {/* ── Key insights ── */}
            <section className="section" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
                <div className="container">
                    <span style={{ color: ML_GREEN, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
                        Key Insights
                    </span>
                    <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', margin: '0.5rem 0 2rem' }}>
                        What This Chapter Actually Teaches
                    </h2>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
                        gap: '1.5rem',
                    }}>
                        {INSIGHTS.map((insight) => (
                            <div key={insight.title} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div style={{ fontSize: '1.75rem' }}>{insight.icon}</div>
                                <h3 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-display)', color: ML_GREEN }}>{insight.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>{insight.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Pipeline anatomy (Engineer/Reviewer focused) ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingTop: '4rem', paddingBottom: '4rem' }}>
                <div className="container">
                    <span style={{ color: ML_GREEN, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
                        Pipeline Anatomy
                    </span>
                    <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', margin: '0.5rem 0 0.75rem' }}>
                        The Preprocessing Pipeline in Full
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '680px', marginBottom: '2rem', lineHeight: 1.7 }}>
                        {audience === 'Engineer'
                            ? 'The ColumnTransformer fans out to 7 sub-pipelines that each handle a different transformation class, then concatenates all outputs into a 24-feature NumPy array fed to the final estimator.'
                            : audience === 'Reviewer'
                            ? 'Scikit-Learn\'s Pipeline and ColumnTransformer classes enforce the discipline of fitting transformers only on training data — preventing data leakage from imputed medians, learned cluster centres, and categorical encodings.'
                            : 'Think of this as a factory assembly line for your data. Raw inputs come in one end; clean, standardised, feature-rich arrays come out the other — automatically and consistently every time.'}
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '1rem' }}>
                        {[
                            { name: 'ratio_pipeline', desc: 'Computes bedrooms_ratio, rooms_per_house, people_per_house via column division + StandardScaler', output: '3 features' },
                            { name: 'log_pipeline', desc: 'Log-transforms heavy-tailed columns (total_bedrooms, total_rooms, population, households, median_income)', output: '5 features' },
                            { name: 'cluster_simil', desc: 'KMeans(n=10) on lat/lon → Gaussian RBF similarity to each cluster centre (geographic encoding)', output: '10 features' },
                            { name: 'cat_pipeline', desc: 'SimpleImputer(most_frequent) + OneHotEncoder for ocean_proximity categorical attribute', output: '5 features' },
                            { name: 'default_num_pipeline', desc: 'SimpleImputer(median) + StandardScaler for remaining numerical column (housing_median_age)', output: '1 feature' },
                        ].map(pipe => (
                            <div key={pipe.name} className="glass-panel" style={{ padding: '1.25rem' }}>
                                <div style={{
                                    fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 700,
                                    color: ML_GREEN, marginBottom: '0.5rem',
                                    background: `${ML_GREEN}12`, padding: '0.2rem 0.5rem',
                                    borderRadius: '4px', display: 'inline-block',
                                }}>
                                    {pipe.name}
                                </div>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: '0.5rem 0' }}>
                                    {pipe.desc}
                                </p>
                                <span style={{
                                    fontSize: '0.78rem', fontWeight: 700,
                                    color: 'var(--text-muted)', letterSpacing: '0.04em',
                                }}>
                                    → {pipe.output}
                                </span>
                            </div>
                        ))}
                        <div className="glass-panel" style={{
                            padding: '1.25rem',
                            background: `linear-gradient(135deg, ${ML_GREEN}10, var(--glass-bg))`,
                            borderColor: `${ML_GREEN}33`,
                            display: 'flex', flexDirection: 'column', justifyContent: 'center',
                        }}>
                            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🎯</div>
                            <div style={{ fontWeight: 700, color: ML_GREEN, marginBottom: '0.25rem' }}>Total output</div>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>24 features → RandomForestRegressor</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Mental models ── */}
            <section className="section" style={{ paddingTop: '4rem', paddingBottom: '5rem' }}>
                <div className="container">
                    <span style={{ color: ML_GREEN, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
                        Mental Models
                    </span>
                    <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', margin: '0.5rem 0 2rem' }}>
                        Three Ideas Worth Keeping
                    </h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '780px' }}>
                        <div className="glass-panel" style={{ borderLeft: `4px solid ${ML_GREEN}`, borderRadius: '0 16px 16px 0', padding: '1.5rem 2rem' }}>
                            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>The test set is your conscience</h3>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                                {audience === 'Engineer'
                                    ? 'Touch the test set exactly once: at the very end, after all hyperparameter decisions are locked. Any adjustment made after seeing test results is implicitly fitting to that test set, invalidating it as an unbiased estimator of generalisation error. Report a confidence interval, not just the point RMSE.'
                                    : audience === 'Reviewer'
                                    ? 'Data snooping bias means that every time you look at the test set, you risk making decisions that overfit to it — even indirectly. The discipline of stratified splitting before exploration, and cross-validation for model selection, exists to preserve the test set\'s integrity as a single honest evaluation.'
                                    : 'Setting aside test data before you look at anything isn\'t just a rule — it\'s protection against your own pattern-matching brain. Humans are extraordinarily good at finding patterns, including ones that don\'t actually exist. The test set measures if you found real signal or manufactured noise.'}
                            </p>
                        </div>

                        <div className="glass-panel" style={{ borderLeft: `4px solid #3b82f6`, borderRadius: '0 16px 16px 0', padding: '1.5rem 2rem' }}>
                            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>Pipelines are reproducibility infrastructure</h3>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                                {audience === 'Engineer'
                                    ? 'A fitted Scikit-Learn Pipeline encapsulates the exact transformation state (imputer medians, scaler statistics, encoder categories, cluster centres) learned from training data. When you call predict() on new data, all transformations apply automatically using training-set statistics — no manual preprocessing required, no leakage possible.'
                                    : audience === 'Reviewer'
                                    ? 'Writing preprocessing as imperative code creates subtle production bugs: what median was used to impute missing bedrooms? Were scalers fitted on training or the whole dataset? A pipeline makes these questions moot — the fit() call records all statistics, and the same pipeline handles training, validation, and production inference identically.'
                                    : 'A pipeline is like a recipe card that the kitchen can follow automatically, every time, perfectly. Without it, every time you get new data you\'d have to manually redo all the cleaning steps — and you\'d inevitably make small mistakes that compound into big errors.'}
                            </p>
                        </div>

                        <div className="glass-panel" style={{ borderLeft: `4px solid #8b5cf6`, borderRadius: '0 16px 16px 0', padding: '1.5rem 2rem' }}>
                            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>Model rot is the silent production killer</h3>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
                                {audience === 'Engineer'
                                    ? 'A model trained on 1990 census data will degrade as neighbourhoods gentrify, coastal restrictions evolve, and demographic patterns shift. Monitor input feature distributions for drift (μ/σ shifts, new categories in ocean_proximity), and instrument downstream proxy metrics. Automate periodic retraining with a performance gate before production swap.'
                                    : audience === 'Reviewer'
                                    ? 'The world that generated your training data is not static. Model rot — the gradual performance decay due to distributional shift between training and inference time — is often undetectable until downstream metrics show problems. The monitoring infrastructure is often harder to build than the model itself.'
                                    : 'A model trained on old data slowly becomes wrong as the world changes — like a GPS that doesn\'t know about new roads. This happens gradually and silently. You need monitoring that notices when the model\'s predictions stop matching reality, before users notice it themselves.'}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Series nav ── */}
            <section style={{ background: 'var(--bg-secondary)', padding: '3rem 0' }}>
                <div className="container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                        <Link href="/knowledge/homl-ch1-ml-landscape" style={{
                            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                            color: ML_GREEN, fontWeight: 600, textDecoration: 'none',
                            padding: '0.75rem 1.25rem', borderRadius: '8px',
                            border: `1px solid ${ML_GREEN}44`,
                            background: `${ML_GREEN}10`,
                        }}>
                            ← Ch.1: The ML Landscape
                        </Link>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            HOML Reading Series · Ch.3 coming next
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
