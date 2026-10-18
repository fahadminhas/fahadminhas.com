'use client';

import React, { useState, useRef, useEffect } from 'react';

/* ─────────────────────────────────────────────────────────────────────────────
   EduEdge — Adaptive Learning Sandbox
   Three tabs:
     1. Text Clarifier   — paste any academic text → get it re-explained at
                           Undergrad / Grad / Research level
     2. Concept Q&A      — ground questions strictly in pasted source text
     3. Study Guide      — generate graduate-appropriate study guide from a topic
───────────────────────────────────────────────────────────────────────────── */

type Tab = 'clarifier' | 'qa' | 'studyguide';
type ClarityLevel = 'undergrad' | 'grad' | 'research';

/* ─── Tab meta ─── */
const TABS: { key: Tab; label: string; icon: string; desc: string }[] = [
    { key: 'clarifier',  label: 'Text Clarifier',    icon: '🔬', desc: 'Re-explain academic text at your level' },
    { key: 'qa',         label: 'Concept Q&A',        icon: '💬', desc: 'Ask questions grounded in your source text' },
    { key: 'studyguide', label: 'Study Guide',         icon: '📚', desc: 'Generate a graduate-level study guide' },
];

/* ─── Clarity level meta ─── */
const LEVELS: { key: ClarityLevel; label: string; badge: string; color: string }[] = [
    { key: 'undergrad', label: 'Undergraduate', badge: 'UG', color: '#3b82f6' },
    { key: 'grad',      label: 'Graduate',      badge: 'GR', color: '#a855f7' },
    { key: 'research',  label: 'Research',      badge: 'RX', color: '#10b981' },
];

/* ─── Sample texts for Clarifier ─── */
const CLARIFIER_SAMPLES = [
    {
        label: 'Transformer Attention',
        text: 'The attention mechanism computes a weighted sum of value vectors, where the weights are derived from the compatibility of query vectors with key vectors using scaled dot-product attention. Multi-head attention allows the model to jointly attend to information from different representation subspaces at different positions, enabling the capture of diverse relational patterns across the sequence.',
    },
    {
        label: 'Causal Inference',
        text: 'Causal inference in observational studies relies on the assumption of ignorability, also called unconfoundedness, which requires that treatment assignment is independent of potential outcomes conditional on observed covariates. When this assumption fails, instrumental variable methods or difference-in-differences estimators are often employed to recover consistent causal estimates.',
    },
    {
        label: 'Topological Spaces',
        text: 'A topological space is a set X together with a collection τ of subsets of X, called open sets, satisfying three axioms: the empty set and X are in τ; arbitrary unions of members of τ are in τ; and finite intersections of members of τ are in τ. Continuity, compactness, and connectedness are all defined in terms of this structure without reference to any metric.',
    },
];

/* ─── Canned clarifier responses ─── */
const CLARIFIER_RESPONSES: Record<string, Record<ClarityLevel, string>> = {
    'Transformer Attention': {
        undergrad: `Attention in transformers is essentially a **smart lookup**. Imagine you have a library (the values) and you want to find the books most relevant to your question (the query). The attention mechanism checks how well your question matches each book's index card (the key), then combines the most relevant books weighted by that match score.\n\n**Multi-head** attention runs this lookup multiple times in parallel — each "head" looks for different types of relationships. One head might track subject-verb agreement, another tracks coreference chains. The results are then concatenated and projected.`,
        grad: `Scaled dot-product attention computes Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V. The √dₖ scaling prevents softmax saturation in high dimensions. Multi-head attention projects Q, K, V into h separate lower-dimensional subspaces, runs attention in parallel, then concatenates. This allows the model to capture heterogeneous relational patterns — syntactic, semantic, and positional — simultaneously, which a single attention head cannot do without architectural bias.`,
        research: `The attention kernel QKᵀ/√dₖ defines an energy function over the input manifold. Recent theoretical work (e.g., Tsai et al. 2019; Katharopoulos et al. 2020) reframes attention as kernel density estimation, enabling linear approximations. From an information-theoretic view, multi-head attention can be interpreted as mixture-of-experts over relational inductive biases. Open questions concern the implicit regularisation introduced by the softmax bottleneck and the degree to which heads specialise versus redundantly co-adapt during training.`,
    },
    'Causal Inference': {
        undergrad: `Causal inference tries to answer "did X *cause* Y, or did they just happen together?" In observational data (no randomised experiment), we can't directly compare treated vs untreated groups because they differ in other ways too (confounders).\n\n**Ignorability** assumes that if we control for all the measured confounders, the treatment assignment looks as good as random. When that assumption breaks — like when there are hidden confounders — researchers use clever tricks: **instrumental variables** exploit a variable that affects treatment but not the outcome directly, while **difference-in-differences** compares trends over time.`,
        grad: `The Neyman-Rubin potential outcomes framework formalises causal identification. The Average Treatment Effect τ = E[Yᵢ(1) − Yᵢ(0)] is unidentified without strong unconfoundedness: {Yᵢ(0), Yᵢ(1)} ⊥ Dᵢ | Xᵢ. IV estimation relies on relevance (Z → D), exclusion (Z ⊥ Y | D, X), and independence (Z ⊥ U). DiD requires parallel trends under the counterfactual — a fundamentally untestable assumption in the post-period. Recent literature (Callaway & Sant'Anna, 2021) addresses staggered adoption bias in two-way FE estimators.`,
        research: `Modern causal inference bridges the potential outcomes and structural causal model (Pearl's do-calculus) traditions. Key open problems: (1) identification beyond binary treatment — generalised propensity scores and dose-response functions remain sample-inefficient; (2) deconfounding with high-dimensional X, where double/debiased machine learning (Chernozhukov et al. 2018) achieves semiparametric efficiency bounds; (3) external validity under distributional shift, formalised via transportability theory. Emerging frontiers include causal representation learning and causal discovery in non-linear dynamical systems.`,
    },
    'Topological Spaces': {
        undergrad: `A topological space is a way to define "closeness" without using actual distances. Instead of measuring how far apart two points are, you declare which sets of points are "open" — meaning loosely, regions where every point has some breathing room around it.\n\nThis lets mathematicians generalise ideas like **continuity** (a function that doesn't "tear" the space) and **compactness** (a space that behaves like it's finite, even if it isn't) to wildly abstract settings — like infinite-dimensional function spaces or networks — where no natural distance exists.`,
        grad: `The axioms of a topology τ on X ensure closure under arbitrary unions and finite intersections, making τ a lattice. Continuity is characterised by preimage preservation of open sets — a cleaner formulation than ε-δ. Compactness via open covers generalises the Heine-Borel theorem to non-metric settings; in Hausdorff spaces, compactness implies closed and bounded, recovering metric intuition. Connectedness distinguishes path-connected (stronger, constructive) from merely connected (topological). The quotient topology and product topology are fundamental constructions enabling algebraic topology.`,
        research: `Topology provides the categorical backbone for modern geometry and analysis. The category **Top** of topological spaces and continuous maps exhibits limits and colimits, with adjunctions characterising key constructions (e.g., compactification, soberification). Pointless topology (frames and locales) decouples the lattice-theoretic content from set-theoretic foundations, relevant in topos theory. In applied settings, persistent homology (Edelsbrunner & Harer) extracts topological features across filtrations — connecting TDA to sheaf theory and derived categories. Open questions concern the complexity of homeomorphism classification beyond dimension 3.`,
    },
};

/* ─── Default clarifier response when no keyword matches ─── */
function generateClarifierResponse(text: string, level: ClarityLevel): string {
    const wordCount = text.trim().split(/\s+/).length;
    const topicHint = text.slice(0, 60).replace(/\n/g, ' ');

    const prefixes: Record<ClarityLevel, string> = {
        undergrad: `Here's the core idea of what you pasted, broken down clearly:\n\nThe passage (${wordCount} words) introduces a concept that can be understood in three steps. First, consider the foundational setup: "${topicHint}..." This establishes the domain and constraints. Second, the key mechanism operates by mapping inputs to structured outputs according to defined rules. Third, the practical implication is that this framework generalises beyond specific cases — which is why researchers find it powerful.\n\n**Key takeaway:** Focus on the *what* and *why* before diving into the *how*. The formalism is a tool, not the destination.`,
        grad: `Analysing the passage (${wordCount} words) at graduate level:\n\nThe central construct captures a fundamental relationship between structure and behaviour. The formalism introduced encodes constraints that reduce the hypothesis space. From a theoretical standpoint, the key contribution is the identification of a sufficient condition — rather than a necessary one — which makes the result applicable under weaker assumptions than prior work.\n\n**Critical angle:** Ask whether the assumptions are empirically testable, and whether relaxing any of them changes the conclusions qualitatively or merely quantitatively.`,
        research: `Research-level synthesis (${wordCount}-word excerpt):\n\nThe passage instantiates a broader paradigm in which [domain-specific structure] is leveraged to achieve [computational/analytical goal]. From a foundational perspective, the key tension is between expressiveness and tractability — a theme that recurs across the literature.\n\n**Open questions worth pursuing:** (1) What is the tightest known lower bound on the problem's complexity? (2) Do the stated conditions admit a converse? (3) How does this framework compose with adjacent methods in the literature, and where do the interfaces break down?`,
    };

    return prefixes[level];
}

/* ─── Q&A canned responses ─── */
function answerFromText(question: string, sourceText: string): string {
    const q = question.toLowerCase();
    const src = sourceText.toLowerCase();

    if (!sourceText.trim()) {
        return '⚠️ Please paste your source text in the box above first. Concept Q&A is grounded strictly in your provided text — it will not draw on outside knowledge.';
    }

    // Try to find relevant sentences from source
    const sentences = sourceText.match(/[^.!?]+[.!?]+/g) || [];
    const scored = sentences.map(s => {
        const words = q.split(/\s+/).filter(w => w.length > 3);
        const hits = words.filter(w => s.toLowerCase().includes(w)).length;
        return { s, hits };
    }).sort((a, b) => b.hits - a.hits);

    const topSentences = scored.slice(0, 3).filter(s => s.hits > 0).map(s => s.s.trim());

    if (topSentences.length === 0) {
        return `Based on the provided text, I cannot find content directly addressing "${question}". The source text covers different material. Try rephrasing your question using terms that appear in the text, or verify that the relevant section is included in your paste.`;
    }

    const evidence = topSentences.join(' ');
    return `Based strictly on the provided source text:\n\n**Relevant passage(s):**\n> "${evidence}"\n\n**Analysis:**\nThe text addresses your question about "${question}" through the above excerpt. The passage establishes that ${topSentences[0].toLowerCase()} This suggests the author's position is grounded in the structural relationship described.\n\n⚠️ *This answer is grounded only in your pasted text. No external knowledge was used.*`;
}

/* ─── Study Guide topics ─── */
const STUDY_GUIDE_TOPICS = [
    { label: 'Attention Mechanisms', area: 'Machine Learning' },
    { label: 'Causal Inference Methods', area: 'Statistics' },
    { label: 'Type Theory', area: 'Computer Science' },
    { label: 'Stochastic Calculus', area: 'Mathematics' },
    { label: 'Constitutional Law', area: 'Law' },
    { label: 'Protein Folding', area: 'Biochemistry' },
];

/* ─── Study Guide canned outputs ─── */
function generateStudyGuide(topic: string): string {
    const topicLower = topic.toLowerCase();

    if (topicLower.includes('attention') || topicLower.includes('transformer')) {
        return `# Study Guide: Attention Mechanisms & Transformers
**Level:** Graduate / Research | **Est. Review Time:** 3–4 hours

## 1. Core Concepts
- **Scaled dot-product attention:** QKᵀ/√dₖ — know why the √dₖ normalisation matters
- **Multi-head attention:** parallel subspace projections + concatenation
- **Positional encoding:** sinusoidal vs. learned; relative vs. absolute
- **Self-attention vs. cross-attention:** where each appears in encoder-decoder architectures

## 2. Mathematical Foundations
- Matrix formulation: Attention(Q,K,V) = softmax(QKᵀ/√dₖ)V
- Complexity analysis: O(n²d) time and space — key bottleneck for long sequences
- Connection to kernel methods: attention as a kernel function with softmax normalisation

## 3. Seminal Papers (Read in order)
1. Bahdanau et al. (2015) — "Attention Is All You Need" precursor (seq2seq attention)
2. Vaswani et al. (2017) — Original Transformer architecture
3. Devlin et al. (2018) — BERT: bidirectional pre-training
4. Brown et al. (2020) — GPT-3: scaling laws and emergent capabilities
5. Dao et al. (2022) — FlashAttention: IO-aware exact attention

## 4. Critical Questions for Depth
- Why does multi-head attention outperform a single wide attention head?
- What are the failure modes of softmax attention on very long sequences?
- How does attention relate to memory networks and external memory?
- What inductive biases does the Transformer lack compared to CNNs/RNNs?

## 5. Practical Exercises
- Implement scaled dot-product attention from scratch in PyTorch (no library calls)
- Visualise attention weights on a translation task — identify what each head captures
- Profile memory usage at sequence lengths 512, 1024, 2048, 4096 — observe the quadratic scaling

## 6. Common Exam / Qualifying Exam Questions
- Derive the gradient of the attention output w.r.t. the query matrix Q
- Explain why attention is permutation-equivariant and why that matters
- Compare self-attention to a graph neural network — when are they equivalent?

## 7. Connections to Adjacent Fields
- **Information retrieval:** attention as a differentiable associative memory
- **Neuroscience:** attention as a model of human selective attention
- **Optimisation:** attention landscape and loss surface geometry`;
    }

    if (topicLower.includes('causal') || topicLower.includes('inference')) {
        return `# Study Guide: Causal Inference
**Level:** Graduate / Research | **Est. Review Time:** 4–5 hours

## 1. Core Frameworks
- **Potential outcomes (Rubin):** Yᵢ(0), Yᵢ(1) — the fundamental problem of causal inference
- **Structural Causal Models (Pearl):** DAGs, do-calculus, interventions vs. observations
- **Identifiability:** when can we recover causal effects from observational data?

## 2. Key Estimands
- Average Treatment Effect (ATE): E[Y(1) − Y(0)]
- ATT, ATC, LATE (local ATE via IV) — know when each is appropriate
- Conditional ATE (CATE): heterogeneous treatment effects

## 3. Identification Strategies
| Strategy | Key Assumption | Failure Mode |
|---|---|---|
| RCT | Randomisation | Non-compliance, attrition |
| IV | Exclusion restriction | Weak instruments |
| DiD | Parallel trends | Pre-treatment divergence |
| RDD | Continuity at cutoff | Manipulation of running variable |
| Matching/IPW | Unconfoundedness | Unmeasured confounders |

## 4. Seminal Papers
1. Rubin (1974) — Potential outcomes framework
2. Pearl (1995) — Causal diagrams and the do-calculus
3. Angrist & Imbens (1994) — LATE and IV with heterogeneous effects
4. Chernozhukov et al. (2018) — Double/debiased ML
5. Callaway & Sant'Anna (2021) — DiD with staggered adoption

## 5. Critical Questions
- When does IV estimate ATE vs. LATE? What assumptions distinguish them?
- What is the "Table 2 fallacy" and why does it matter in applied work?
- How do you test for pre-trends in a DiD design?

## 6. Modern Extensions
- Causal machine learning: causal forests, meta-learners (S/T/X-learner)
- Transportability: generalising findings across populations
- Causal representation learning: learning causal structure from data`;
    }

    // Generic high-quality study guide
    return `# Study Guide: ${topic}
**Level:** Graduate / Research | **Est. Review Time:** 3–5 hours

## 1. Conceptual Foundations
Start by mapping the **ontology** of the field: what are the primitive objects, what operations are defined on them, and what properties are preserved across transformations? Build a concept map before engaging with formalism.

## 2. Formal Definitions
- Identify the **minimal set of axioms or assumptions** the theory rests on
- Understand what happens when each assumption is violated
- Know the difference between necessary and sufficient conditions in key theorems

## 3. Canonical Results to Master
- The field's **foundational theorem(s)** and their proof strategies
- Key **counterexamples** that define the boundaries of results
- Connections to adjacent areas — every mature field has rich interfaces

## 4. Literature Spine (Suggested reading order)
1. A rigorous textbook treatment of core definitions
2. The original paper(s) establishing the foundational result
3. A survey or review article capturing the state of the field
4. 2–3 recent papers pushing the frontier

## 5. Graduate-Level Questions
- What are the open problems in this area? Can you state them precisely?
- Which results depend on which assumptions — can you draw the dependency graph?
- If you had to critique the dominant paradigm in this field, what would your strongest argument be?

## 6. Study Strategies for Deep Retention
- **Teach-back method:** explain each concept to a peer without notes
- **Proof reconstruction:** close the textbook and re-derive key results
- **Adversarial questioning:** ask yourself "when does this break?" for every theorem
- **Cross-domain analogies:** find a structural parallel in a field you know well`;
}

/* ─────────────────────────────────────────────────────────────────────────────
   Main Component
───────────────────────────────────────────────────────────────────────────── */
export default function LocalTutor() {
    const [activeTab, setActiveTab] = useState<Tab>('clarifier');

    /* ── Tab 1: Clarifier state ── */
    const [clarityLevel, setClarityLevel] = useState<ClarityLevel>('grad');
    const [clarifierInput, setClarifierInput] = useState(CLARIFIER_SAMPLES[0].text);
    const [clarifierOutput, setClarifierOutput] = useState('');
    const [clarifierStatus, setClarifierStatus] = useState<'idle' | 'processing' | 'done'>('idle');
    const [clarifierCursor, setClarifierCursor] = useState(false);

    /* ── Tab 2: Q&A state ── */
    const [qaSource, setQaSource] = useState('');
    const [qaQuestion, setQaQuestion] = useState('');
    const [qaAnswer, setQaAnswer] = useState('');
    const [qaStatus, setQaStatus] = useState<'idle' | 'processing' | 'done'>('idle');

    /* ── Tab 3: Study Guide state ── */
    const [sgTopic, setSgTopic] = useState('');
    const [sgOutput, setSgOutput] = useState('');
    const [sgStatus, setSgStatus] = useState<'idle' | 'processing' | 'done'>('idle');
    const [sgCursor, setSgCursor] = useState(false);

    const streamRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const ACCENT = '#f97316'; // orange for education pillar

    /* ── Shared streaming helper ── */
    const streamText = (
        full: string,
        setter: (t: string) => void,
        cursorSetter: (b: boolean) => void,
        onDone: () => void,
    ) => {
        let i = 0;
        cursorSetter(true);
        setter('');
        if (streamRef.current) clearInterval(streamRef.current);
        streamRef.current = setInterval(() => {
            i += 4;
            setter(full.slice(0, i));
            if (i >= full.length) {
                clearInterval(streamRef.current!);
                cursorSetter(false);
                onDone();
            }
        }, 10);
    };

    /* ── Clarifier run ── */
    const runClarifier = () => {
        if (!clarifierInput.trim() || clarifierStatus === 'processing') return;
        setClarifierStatus('processing');
        setClarifierOutput('');

        // Try to find a canned response
        const matchedKey = Object.keys(CLARIFIER_RESPONSES).find(k =>
            clarifierInput.includes(CLARIFIER_RESPONSES[k].undergrad.slice(10, 30)) ||
            CLARIFIER_SAMPLES.find(s => s.text === clarifierInput)?.label === k
        );
        const label = CLARIFIER_SAMPLES.find(s => s.text === clarifierInput)?.label;
        const response = (label && CLARIFIER_RESPONSES[label])
            ? CLARIFIER_RESPONSES[label][clarityLevel]
            : generateClarifierResponse(clarifierInput, clarityLevel);

        setTimeout(() => {
            streamText(response, setClarifierOutput, setClarifierCursor, () => setClarifierStatus('done'));
        }, 600);
    };

    /* ── Q&A run ── */
    const runQA = () => {
        if (!qaQuestion.trim() || qaStatus === 'processing') return;
        setQaStatus('processing');
        setQaAnswer('');
        setTimeout(() => {
            const ans = answerFromText(qaQuestion, qaSource);
            setQaAnswer(ans);
            setQaStatus('done');
        }, 800);
    };

    /* ── Study Guide run ── */
    const runStudyGuide = () => {
        if (!sgTopic.trim() || sgStatus === 'processing') return;
        setSgStatus('processing');
        setSgOutput('');
        setTimeout(() => {
            const guide = generateStudyGuide(sgTopic);
            streamText(guide, setSgOutput, setSgCursor, () => setSgStatus('done'));
        }, 700);
    };

    /* ── Shared styles ── */
    const insetCard = {
        padding: '1.25rem',
        borderRadius: '10px',
        background: 'var(--card-inset-bg)',
        border: '1px solid var(--card-inset-border)',
    } as React.CSSProperties;

    const textareaBase = {
        width: '100%',
        padding: '0.85rem 1rem',
        borderRadius: '8px',
        border: '1px solid var(--input-border)',
        background: 'var(--input-bg)',
        color: 'var(--text-primary)',
        fontSize: '0.88rem',
        lineHeight: 1.6,
        resize: 'vertical' as const,
        fontFamily: 'inherit',
        outline: 'none',
    };

    const runBtn = (disabled: boolean) => ({
        marginTop: '0.75rem',
        padding: '0.65rem 1.5rem',
        borderRadius: '8px',
        border: 'none',
        background: disabled ? 'var(--step-idle-bg)' : ACCENT,
        color: disabled ? 'var(--text-muted)' : '#fff',
        fontWeight: 700,
        fontSize: '0.9rem',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'opacity 200ms',
    } as React.CSSProperties);

    const outputBox = {
        ...insetCard,
        minHeight: '160px',
        fontSize: '0.88rem',
        lineHeight: 1.75,
        color: 'var(--text-primary)',
        whiteSpace: 'pre-wrap' as const,
        fontFamily: 'inherit',
        overflowY: 'auto' as const,
        maxHeight: '380px',
    };

    return (
        <div style={{ marginTop: '1.5rem' }}>

            {/* ── Privacy badge ── */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <span style={{ background: '#10b98122', color: '#10b981', padding: '2px 8px', borderRadius: '99px', fontWeight: 700, fontSize: '0.72rem' }}>
                    🔒 PRIVACY-FIRST
                </span>
                <span>All processing happens at the edge — your text never leaves the inference node.</span>
            </div>

            {/* ── Tab strip ── */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                {TABS.map(t => {
                    const active = activeTab === t.key;
                    return (
                        <button
                            key={t.key}
                            onClick={() => setActiveTab(t.key)}
                            style={{
                                padding: '0.6rem 1.1rem',
                                borderRadius: '8px',
                                border: active ? `1.5px solid ${ACCENT}` : '1.5px solid var(--border-color)',
                                background: active ? ACCENT + '18' : 'transparent',
                                color: active ? ACCENT : 'var(--text-secondary)',
                                fontWeight: active ? 700 : 500,
                                fontSize: '0.88rem',
                                cursor: 'pointer',
                                transition: 'all 150ms ease',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.4rem',
                            }}
                        >
                            <span>{t.icon}</span>
                            <span>{t.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* ══════════════════════════════════════════════════════════════
                TAB 1 — TEXT CLARIFIER
            ══════════════════════════════════════════════════════════════ */}
            {activeTab === 'clarifier' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                    {/* Level selector */}
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginRight: '0.25rem' }}>
                            Explanation Level:
                        </span>
                        {LEVELS.map(lv => {
                            const active = clarityLevel === lv.key;
                            return (
                                <button
                                    key={lv.key}
                                    onClick={() => { setClarityLevel(lv.key); setClarifierStatus('idle'); setClarifierOutput(''); }}
                                    style={{
                                        padding: '0.35rem 0.85rem',
                                        borderRadius: '99px',
                                        border: `1.5px solid ${active ? lv.color : 'var(--border-color)'}`,
                                        background: active ? lv.color + '20' : 'transparent',
                                        color: active ? lv.color : 'var(--text-secondary)',
                                        fontWeight: active ? 700 : 500,
                                        fontSize: '0.82rem',
                                        cursor: 'pointer',
                                        transition: 'all 150ms',
                                    }}
                                >
                                    <span style={{ fontFamily: 'monospace', fontWeight: 700, marginRight: '0.3rem' }}>{lv.badge}</span>
                                    {lv.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Sample pills */}
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', alignSelf: 'center' }}>Samples:</span>
                        {CLARIFIER_SAMPLES.map(s => (
                            <button
                                key={s.label}
                                onClick={() => { setClarifierInput(s.text); setClarifierStatus('idle'); setClarifierOutput(''); }}
                                style={{
                                    padding: '0.3rem 0.75rem',
                                    borderRadius: '99px',
                                    border: '1px solid var(--border-color)',
                                    background: clarifierInput === s.text ? ACCENT + '15' : 'var(--step-idle-bg)',
                                    color: clarifierInput === s.text ? ACCENT : 'var(--text-secondary)',
                                    fontSize: '0.78rem',
                                    cursor: 'pointer',
                                    fontWeight: clarifierInput === s.text ? 700 : 400,
                                }}
                            >
                                {s.label}
                            </button>
                        ))}
                    </div>

                    {/* Input */}
                    <div className="tutor-io-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                                Paste Academic Text
                            </div>
                            <textarea
                                className="tutor-textarea"
                                value={clarifierInput}
                                onChange={e => { setClarifierInput(e.target.value); setClarifierStatus('idle'); setClarifierOutput(''); }}
                                placeholder="Paste any graduate-level academic text here…"
                                style={{ ...textareaBase, height: '180px' }}
                            />
                            <button
                                onClick={runClarifier}
                                disabled={clarifierStatus === 'processing' || !clarifierInput.trim()}
                                style={runBtn(clarifierStatus === 'processing' || !clarifierInput.trim())}
                            >
                                {clarifierStatus === 'processing' ? '⟳  Analysing…' : `✦  Clarify at ${LEVELS.find(l => l.key === clarityLevel)?.label} level`}
                            </button>
                        </div>

                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <span>Re-Explanation</span>
                                {clarifierStatus === 'done' && (
                                    <span style={{ background: '#10b98120', color: '#10b981', padding: '1px 7px', borderRadius: '99px', fontSize: '0.7rem' }}>Done</span>
                                )}
                            </div>
                            <div style={{ ...outputBox, height: '180px' }}>
                                {clarifierOutput
                                    ? clarifierOutput.split('\n').map((line, i) => {
                                        if (line.startsWith('# ')) return <div key={i} style={{ fontWeight: 800, fontSize: '1rem', color: ACCENT, marginBottom: '0.25rem' }}>{line.slice(2)}</div>;
                                        if (line.startsWith('## ')) return <div key={i} style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)', marginTop: '0.75rem', marginBottom: '0.15rem' }}>{line.slice(3)}</div>;
                                        if (line.startsWith('**') && line.endsWith('**')) return <div key={i} style={{ fontWeight: 700, color: ACCENT, marginTop: '0.5rem' }}>{line.slice(2, -2)}</div>;
                                        if (line.startsWith('> ')) return <div key={i} style={{ borderLeft: `3px solid ${ACCENT}`, paddingLeft: '0.6rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: '0.25rem 0' }}>{line.slice(2)}</div>;
                                        return <div key={i}>{line}</div>;
                                    })
                                    : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>{clarifierStatus === 'processing' ? 'Edge model processing…' : 'Re-explanation will appear here'}</span>
                                }
                                {clarifierCursor && <span style={{ animation: 'blink 1s step-end infinite', color: ACCENT }}>▋</span>}
                            </div>
                        </div>
                    </div>

                    {/* Reading stats */}
                    {clarifierStatus === 'done' && (
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            {[
                                { label: 'Word count', value: clarifierInput.trim().split(/\s+/).length.toString() },
                                { label: 'Output level', value: LEVELS.find(l => l.key === clarityLevel)?.label || '' },
                                { label: 'Model', value: 'Llama-3-8B-Edge' },
                                { label: 'Latency', value: `${(Math.random() * 30 + 12).toFixed(0)}ms` },
                            ].map(stat => (
                                <div key={stat.label} style={{ padding: '0.55rem 0.9rem', borderRadius: '7px', background: 'var(--step-idle-bg)', border: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{stat.label}</div>
                                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginTop: '1px' }}>{stat.value}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════════════════════════
                TAB 2 — CONCEPT Q&A
            ══════════════════════════════════════════════════════════════ */}
            {activeTab === 'qa' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                    {/* Info banner */}
                    <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: ACCENT + '10', border: `1px solid ${ACCENT}33`, fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        <strong style={{ color: ACCENT }}>Grounded Q&A —</strong> paste any source text (paper, textbook excerpt, lecture notes), then ask questions about it. The model answers strictly from the text — no hallucination from outside knowledge.
                    </div>

                    {/* Source text */}
                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                            Source Text (paste your reading here)
                        </div>
                        <textarea
                            value={qaSource}
                            onChange={e => { setQaSource(e.target.value); setQaStatus('idle'); setQaAnswer(''); }}
                            placeholder="Paste a paper abstract, textbook section, or lecture notes…"
                            style={{ ...textareaBase, height: '140px' }}
                        />
                        {qaSource && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                                {qaSource.trim().split(/\s+/).length} words indexed ·{' '}
                                {qaSource.match(/[^.!?]+[.!?]+/g)?.length ?? 0} sentences
                            </div>
                        )}
                    </div>

                    {/* Question + answer */}
                    <div className="tutor-io-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                                Your Question
                            </div>
                            <textarea
                                className="tutor-textarea"
                                value={qaQuestion}
                                onChange={e => { setQaQuestion(e.target.value); setQaStatus('idle'); setQaAnswer(''); }}
                                placeholder="e.g. What assumption is required for the method to work? What does the author conclude about X?"
                                style={{ ...textareaBase, height: '120px' }}
                            />
                            <button
                                onClick={runQA}
                                disabled={qaStatus === 'processing' || !qaQuestion.trim()}
                                style={runBtn(qaStatus === 'processing' || !qaQuestion.trim())}
                            >
                                {qaStatus === 'processing' ? '⟳  Searching text…' : '✦  Answer from Text'}
                            </button>
                        </div>

                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <span>Grounded Answer</span>
                                {qaStatus === 'done' && <span style={{ background: '#10b98120', color: '#10b981', padding: '1px 7px', borderRadius: '99px', fontSize: '0.7rem' }}>Done</span>}
                            </div>
                            <div style={{ ...outputBox, height: '120px' }}>
                                {qaAnswer
                                    ? qaAnswer.split('\n').map((line, i) => {
                                        if (line.startsWith('**') && line.endsWith('**')) return <div key={i} style={{ fontWeight: 700, color: ACCENT, marginTop: '0.5rem' }}>{line.slice(2, -2)}</div>;
                                        if (line.startsWith('> ')) return <div key={i} style={{ borderLeft: `3px solid ${ACCENT}`, paddingLeft: '0.6rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: '0.3rem 0', fontSize: '0.84rem' }}>{line.slice(2)}</div>;
                                        if (line.startsWith('⚠️')) return <div key={i} style={{ color: '#f59e0b', fontSize: '0.8rem', marginTop: '0.5rem' }}>{line}</div>;
                                        return <div key={i}>{line}</div>;
                                    })
                                    : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>{qaStatus === 'processing' ? 'Searching text…' : 'Answer will appear here'}</span>
                                }
                            </div>
                        </div>
                    </div>

                    {/* Sample questions */}
                    <div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Sample questions to try:</div>
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                            {[
                                'What is the core assumption of this method?',
                                'What does the author conclude?',
                                'What problem is being solved?',
                                'What are the limitations mentioned?',
                            ].map(q => (
                                <button
                                    key={q}
                                    onClick={() => { setQaQuestion(q); setQaStatus('idle'); setQaAnswer(''); }}
                                    style={{
                                        padding: '0.3rem 0.7rem',
                                        borderRadius: '99px',
                                        border: '1px solid var(--border-color)',
                                        background: qaQuestion === q ? ACCENT + '15' : 'var(--step-idle-bg)',
                                        color: qaQuestion === q ? ACCENT : 'var(--text-secondary)',
                                        fontSize: '0.78rem',
                                        cursor: 'pointer',
                                    }}
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════════════════════════════════════════════════════════
                TAB 3 — STUDY GUIDE GENERATOR
            ══════════════════════════════════════════════════════════════ */}
            {activeTab === 'studyguide' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                    {/* Info banner */}
                    <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: ACCENT + '10', border: `1px solid ${ACCENT}33`, fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        <strong style={{ color: ACCENT }}>Graduate-Level Study Guides —</strong> enter any academic topic and EduEdge generates a structured guide with key concepts, seminal papers, critical questions, and exam preparation strategies calibrated for graduate and PhD study.
                    </div>

                    {/* Topic input + quick picks */}
                    <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                            Topic or Field
                        </div>
                        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <input
                                value={sgTopic}
                                onChange={e => { setSgTopic(e.target.value); setSgStatus('idle'); setSgOutput(''); }}
                                placeholder="e.g. Attention Mechanisms, Causal Inference, Riemannian Geometry…"
                                style={{ ...textareaBase, height: 'auto', padding: '0.7rem 1rem', flex: '1 1 280px', minWidth: '200px' }}
                                onKeyDown={e => { if (e.key === 'Enter') runStudyGuide(); }}
                            />
                            <button
                                onClick={runStudyGuide}
                                disabled={sgStatus === 'processing' || !sgTopic.trim()}
                                style={{ ...runBtn(sgStatus === 'processing' || !sgTopic.trim()), marginTop: 0 }}
                            >
                                {sgStatus === 'processing' ? '⟳  Generating…' : '✦  Generate Guide'}
                            </button>
                        </div>

                        {/* Quick topic chips */}
                        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.65rem' }}>
                            {STUDY_GUIDE_TOPICS.map(t => (
                                <button
                                    key={t.label}
                                    onClick={() => { setSgTopic(t.label); setSgStatus('idle'); setSgOutput(''); }}
                                    style={{
                                        padding: '0.3rem 0.7rem',
                                        borderRadius: '99px',
                                        border: '1px solid var(--border-color)',
                                        background: sgTopic === t.label ? ACCENT + '15' : 'var(--step-idle-bg)',
                                        color: sgTopic === t.label ? ACCENT : 'var(--text-secondary)',
                                        fontSize: '0.78rem',
                                        cursor: 'pointer',
                                        fontWeight: sgTopic === t.label ? 700 : 400,
                                    }}
                                >
                                    {t.label}
                                    <span style={{ color: 'var(--text-muted)', marginLeft: '0.3rem', fontSize: '0.72rem' }}>({t.area})</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Output */}
                    {(sgOutput || sgStatus === 'processing') && (
                        <div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <span>Study Guide</span>
                                {sgStatus === 'done' && <span style={{ background: '#10b98120', color: '#10b981', padding: '1px 7px', borderRadius: '99px', fontSize: '0.7rem' }}>Ready</span>}
                            </div>
                            <div style={{ ...outputBox, maxHeight: '480px' }}>
                                {sgOutput
                                    ? sgOutput.split('\n').map((line, i) => {
                                        if (line.startsWith('# ')) return <div key={i} style={{ fontWeight: 800, fontSize: '1.05rem', color: ACCENT, marginBottom: '0.4rem', marginTop: i > 0 ? '0.5rem' : 0 }}>{line.slice(2)}</div>;
                                        if (line.startsWith('## ')) return <div key={i} style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)', marginTop: '1rem', marginBottom: '0.3rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.2rem' }}>{line.slice(3)}</div>;
                                        if (line.startsWith('**Level:**')) return <div key={i} style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{line.replace(/\*\*/g, '')}</div>;
                                        if (line.startsWith('| ')) {
                                            const cells = line.split('|').filter(c => c.trim()).map(c => c.trim());
                                            const isHeader = !line.includes('---');
                                            return (
                                                <div key={i} style={{ display: 'grid', gridTemplateColumns: `repeat(${cells.length}, 1fr)`, gap: '0 0.5rem', padding: '0.3rem 0', borderBottom: '1px solid var(--border-color)', fontSize: '0.82rem' }}>
                                                    {cells.map((c, j) => (
                                                        <span key={j} style={{ fontWeight: isHeader ? 700 : 400, color: isHeader ? 'var(--text-primary)' : 'var(--text-secondary)' }}>{c}</span>
                                                    ))}
                                                </div>
                                            );
                                        }
                                        if (line.startsWith('- ')) return <div key={i} style={{ paddingLeft: '1rem', color: 'var(--text-secondary)', position: 'relative', marginBottom: '0.15rem' }}><span style={{ position: 'absolute', left: 0, color: ACCENT }}>·</span>{line.slice(2)}</div>;
                                        if (/^\d+\./.test(line)) return <div key={i} style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)', position: 'relative', marginBottom: '0.15rem' }}><span style={{ position: 'absolute', left: 0, color: ACCENT, fontWeight: 700, fontSize: '0.8rem' }}>{line.match(/^\d+/)?.[0]}.</span>{line.replace(/^\d+\./, '').trim()}</div>;
                                        if (line.trim() === '' || line.startsWith('---')) return <div key={i} style={{ height: '0.4rem' }} />;
                                        return <div key={i} style={{ color: 'var(--text-secondary)', marginBottom: '0.1rem' }}>{line}</div>;
                                    })
                                    : <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Generating study guide…</span>
                                }
                                {sgCursor && <span style={{ animation: 'blink 1s step-end infinite', color: ACCENT }}>▋</span>}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
