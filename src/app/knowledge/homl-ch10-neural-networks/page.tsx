'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function Ch10NeuralNetworks() {
    const { audience } = useAudience();
    const accentColor = '#10b981';

    const activationFunctions = [
        {
            name: 'ReLU',
            formula: 'max(0, z)',
            vanishingGrad: 'No (for z > 0)',
            default: 'Yes — hidden layers default',
            note: 'Dying ReLU problem (neurons stuck at 0). Use LeakyReLU or ELU if an issue.',
        },
        {
            name: 'Sigmoid',
            formula: '1 / (1 + e⁻ᶻ)',
            vanishingGrad: 'Yes — saturates near 0/1',
            default: 'Output layer (binary classification)',
            note: 'Squashes to (0,1). Outputs are probabilities. Slow training for hidden layers.',
        },
        {
            name: 'Softmax',
            formula: 'exp(zᵢ) / Σ exp(zⱼ)',
            vanishingGrad: 'Mild',
            default: 'Output layer (multiclass)',
            note: 'Converts logits to probability distribution summing to 1.',
        },
        {
            name: 'tanh',
            formula: '(eᶻ − e⁻ᶻ) / (eᶻ + e⁻ᶻ)',
            vanishingGrad: 'Yes — saturates near ±1',
            default: 'Less common; some recurrent nets',
            note: 'Zero-centred unlike sigmoid. Better for deep nets than sigmoid but slower than ReLU.',
        },
    ];

    const backpropSteps = [
        { step: '1', title: 'Forward pass', detail: 'Compute predictions ŷ by passing inputs through all layers sequentially. Store all intermediate activations.' },
        { step: '2', title: 'Compute loss', detail: 'Compare ŷ to y using the loss function (MSE for regression; cross-entropy for classification).' },
        { step: '3', title: 'Backward pass', detail: 'Apply the chain rule from output to input: ∂L/∂wᵢ = (∂L/∂aⱼ) · (∂aⱼ/∂wᵢ). This is the gradient.' },
        { step: '4', title: 'Update weights', detail: 'θ ← θ − η · ∇θL. Optimisers (Adam, SGD+momentum) determine how the gradient translates into a weight update.' },
    ];

    const layerTypes = [
        {
            name: 'Dense (Fully Connected)',
            equation: 'a = activation(Wx + b)',
            when: 'Default for tabular data, final layers of most networks',
            note: 'All inputs connect to all outputs. O(n_in · n_out) parameters.',
        },
        {
            name: 'Batch Normalisation',
            equation: 'z_norm = (z − μ) / σ; y = γ·z_norm + β',
            when: 'After Dense/Conv layers in deep networks',
            note: 'Stabilises training; allows higher learning rates; acts as mild regulariser.',
        },
        {
            name: 'Dropout',
            equation: 'p(drop) = dropout_rate per neuron per step',
            when: 'Regularisation in large networks',
            note: 'Randomly sets neurons to 0 during training. Test-time: all neurons active. Effective against co-adaptation.',
        },
        {
            name: 'Conv2D',
            equation: 'feature_map = kernel ⊛ input',
            when: 'Images, sequence data, spatial structure',
            note: 'Parameter sharing: same kernel applied everywhere. Translation-invariant features.',
        },
    ];

    const kerasPatterns = [
        {
            label: 'Sequential API',
            code: `model = tf.keras.Sequential([
    tf.keras.layers.Dense(300, activation='relu'),
    tf.keras.layers.Dense(100, activation='relu'),
    tf.keras.layers.Dense(10, activation='softmax')
])`,
            when: 'Simple linear stack of layers. Most classification/regression.',
        },
        {
            label: 'Compile + Fit',
            code: `model.compile(
    optimizer='adam',
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
)
history = model.fit(X_train, y_train,
    epochs=30, validation_split=0.1)`,
            when: 'Standard training loop. history.history tracks metrics per epoch.',
        },
    ];

    const mentalModels = [
        { num: '01', title: 'A neuron is a weighted sum + threshold', body: 'Each artificial neuron computes a dot product of its inputs with weights, adds a bias, then applies a non-linear activation. Stack enough of these and the universal approximation theorem guarantees you can approximate any continuous function.' },
        { num: '02', title: 'Depth creates compositionality', body: 'Shallow networks need exponentially many neurons to represent what deep networks do compactly. Each layer builds on abstractions from the previous: pixels → edges → shapes → objects → classes.' },
        { num: '03', title: 'Backprop = chain rule at scale', body: 'The chain rule of calculus lets you compute how each weight affects the loss by multiplying gradients backwards through the network. Automatic differentiation (autodiff) in TensorFlow/PyTorch does this symbolically — you never implement it manually.' },
        { num: '04', title: 'Vanishing gradients kill deep learning', body: 'Sigmoid and tanh saturate — their gradients near 0 or 1 are essentially zero. Multiply many near-zero gradients together and the signal disappears in early layers. ReLU prevents this for positive activations. Batch norm also helps.' },
        { num: '05', title: 'Adam = SGD + moment + scale', body: 'Adam tracks a running mean of gradients (momentum) and a running mean of squared gradients (adaptive scaling per parameter). This makes learning rates effectively per-parameter and naturally decaying. Usually the safest default.' },
        { num: '06', title: 'Callbacks = training hooks', body: 'ModelCheckpoint saves the best weights. EarlyStopping halts when val_loss plateaus. ReduceLROnPlateau shrinks learning rate when stuck. TensorBoard logs metrics for visualisation. Use all four in every serious training run.' },
        { num: '07', title: 'Transfer learning = steal most of the model', body: 'Pre-trained networks (ResNet, BERT) already learned useful representations from massive datasets. Freeze their weights, add a new head, and fine-tune on your small dataset. Achieves state-of-the-art with 1% of the data required for training from scratch.' },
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
                            HOML · Ch.10
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>April 2026</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>·</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>16 min read</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1.5rem' }}>
                        Neural Networks with Keras: MLPs, Backpropagation & the Deep Learning Toolkit
                    </h1>

                    <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08` }}>
                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Neural networks are inspired — loosely — by the brain. Each "neuron" takes in several numbers, multiplies each by a learned weight, sums them up, and passes the result through a squashing function. Stack thousands of these in layers and train them on examples, and the network learns to recognise patterns far beyond what any hand-crafted algorithm could. Chapter 10 introduces the architecture, explains how training works (backpropagation), and shows how to build networks in Keras with surprisingly few lines of code.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                Chapter 10 opens Part II of HOML, covering the McCulloch–Pitts neuron → Perceptron → MLP lineage, activation functions (ReLU, sigmoid, softmax, tanh), backpropagation via autodiff and the chain rule, the Keras Sequential and Functional APIs, model compilation (loss, optimizer, metrics), callbacks (ModelCheckpoint, EarlyStopping, TensorBoard), and hyperparameter tuning with Keras Tuner. The regression/classification examples on California Housing and Fashion-MNIST ground every concept.
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>
                                MLP forward pass: aˡ = activation(Wˡaˡ⁻¹ + bˡ). Backprop: δˡ = ((Wˡ⁺¹)ᵀδˡ⁺¹) ⊙ σ′(zˡ); ∂L/∂Wˡ = δˡ(aˡ⁻¹)ᵀ. Adam: m←β₁m+(1−β₁)g; v←β₂v+(1−β₂)g²; θ−=η·m̂/√v̂+ε. BatchNorm: z_hat=(z−μ)/σ; y=γ·z_hat+β; γ,β learnable. keras: model.compile(optimizer='adam', loss='sparse_categorical_crossentropy'); callbacks=[EarlyStopping(patience=10), ModelCheckpoint('best.keras', save_best_only=True)].
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Body ── */}
            <section className="section" style={{ paddingTop: '4rem' }}>
                <div className="container">
                    <div className="article-content" style={{ maxWidth: '760px' }}>

                        {/* 1. From Perceptron to MLP */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            From Perceptron to Multi-Layer Networks
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                The simplest neural network is a Perceptron — one layer of neurons, each making a yes/no decision. Rosenblatt's 1958 Perceptron could learn to classify linearly separable data. But it couldn't solve XOR. The fix: add hidden layers between input and output. This "Multi-Layer Perceptron" (MLP) can represent any function given enough neurons — the Universal Approximation Theorem guarantees it.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                A Perceptron computes a step function of a weighted sum: ŷ = step(wᵀx + b). The Perceptron learning rule converges if data is linearly separable; fails on XOR. Adding hidden layers with non-linear activations creates an MLP. The Universal Approximation Theorem: a single hidden layer with enough neurons can approximate any measurable function on a compact domain. Depth makes this practical at polynomial (not exponential) width.
                            </p>
                        )}

                        {/* 2. Backpropagation */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Backpropagation: How Networks Learn
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Backpropagation is the algorithm that teaches a neural network. After each prediction, the network measures how wrong it was (the loss). It then traces backwards through every layer and asks: "How much did each weight contribute to this error?" The chain rule of calculus makes this tractable. Once every weight's "fault share" is known, they all nudge in the direction that reduces the error.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Backprop applies reverse-mode autodiff to compute ∂L/∂θ exactly. Two passes per mini-batch: forward (compute all activations + cache them), backward (compute gradients using the chain rule from output to input). Modern frameworks (TensorFlow, PyTorch) implement this via computational graphs — you never write ∂L/∂w manually.
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem' }}>
                            {backpropSteps.map((s) => (
                                <div key={s.step} className="glass-panel" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', borderColor: `${accentColor}22` }}>
                                    <span style={{ fontFamily: 'var(--font-display)', color: accentColor, fontSize: '0.85rem', fontWeight: 700, minWidth: '1.5rem', paddingTop: '0.1rem' }}>{s.step}</span>
                                    <div>
                                        <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.2rem' }}>{s.title}</strong>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{s.detail}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 3. Activation Functions */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Activation Functions
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Without non-linearity, stacking layers does nothing — you'd just get another linear model. Activation functions introduce the bends and curves that let networks model complex patterns. ReLU (Rectified Linear Unit) is the modern default for hidden layers: if a neuron's weighted sum is positive, pass it through; if negative, output zero. For output layers, sigmoid gives you a probability, softmax gives you a probability distribution across classes.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Activation functions provide the non-linearity that makes deep networks powerful. ReLU dominates hidden layers: computationally trivial, doesn't saturate for z&gt;0, but can "die" (unit permanently stuck at 0). Variants: LeakyReLU (small negative slope), ELU (smooth, negative saturation), SELU (self-normalising). Output activations depend on task: sigmoid (binary), softmax (multiclass), linear (regression).
                            </p>
                        )}

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                            {activationFunctions.map((a) => (
                                <div key={a.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>{a.name}</h3>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'monospace' }}>{a.formula}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Vanishing grad:</strong> {a.vanishingGrad} | <strong style={{ color: 'var(--text-secondary)' }}>Default:</strong> {a.default}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{a.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* 4. Key Layer Types */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Key Layer Types
                        </h2>

                        <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                            {layerTypes.map((l) => (
                                <div key={l.name} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>{l.name}</h3>
                                        <span style={{ background: `${accentColor}15`, color: accentColor, padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', fontFamily: 'monospace' }}>{l.equation}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}><strong style={{ color: 'var(--text-secondary)' }}>Use when:</strong> {l.when}</p>
                                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{l.note}</p>
                                </div>
                            ))}
                        </div>

                        {/* 5. Keras API */}
                        <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginTop: '3rem', marginBottom: '1rem' }}>
                            Building with Keras
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Keras is TensorFlow's high-level API — it lets you describe a neural network in plain terms ("add a layer of 300 neurons, then 100, then 10") and handles all the calculus automatically. You specify the architecture, pick a loss function and optimiser, and call fit(). Keras monitors training, saves the best model, and can visualise metrics in TensorBoard — all with a handful of lines.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                Keras offers three APIs: Sequential (linear stack), Functional (DAG, multiple inputs/outputs, shared layers), and Subclassing (full Python control). The Functional API handles most real-world architectures. compile() sets loss, optimizer, and metrics; fit() runs the training loop with callbacks. history.history tracks per-epoch train/val metrics for learning curve analysis.
                            </p>
                        )}

                        {audience === 'Engineer' && (
                            <div style={{ display: 'grid', gap: '1rem', marginBottom: '2rem' }}>
                                {kerasPatterns.map((p) => (
                                    <div key={p.label} className="glass-panel" style={{ borderColor: `${accentColor}33` }}>
                                        <p style={{ margin: '0 0 0.5rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>{p.label}</p>
                                        <pre style={{ margin: '0 0 0.5rem', color: 'var(--text-secondary)', fontSize: '0.82rem', lineHeight: 1.7, overflowX: 'auto', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '6px' }}>{p.code}</pre>
                                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.82rem' }}>{p.when}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Callbacks highlight */}
                        <div className="glass-panel" style={{ borderColor: `${accentColor}33`, background: `${accentColor}08`, marginBottom: '2rem', marginTop: audience === 'Engineer' ? 0 : '1.5rem' }}>
                            <p style={{ margin: '0 0 0.4rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', fontWeight: 600 }}>Essential Callbacks</p>
                            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>
                                <strong>ModelCheckpoint</strong> — saves model when val_loss improves (save_best_only=True). <strong>EarlyStopping</strong> — halts training when val_loss doesn't improve for patience epochs; restore_best_weights=True resets to the saved best. <strong>ReduceLROnPlateau</strong> — halves learning rate after N stagnant epochs. <strong>TensorBoard</strong> — logs training metrics, histograms, and computational graph for browser visualisation.
                            </p>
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
                                <strong style={{ color: 'var(--text-primary)' }}>Part of the HOML series.</strong> These notes distil <em>Hands-On Machine Learning with Scikit-Learn, Keras &amp; TensorFlow</em> (3rd ed.) by Aurélien Géron. Chapter 10 marks the transition from classical ML to deep learning — the foundation for CNNs, RNNs, Transformers, and beyond.
                            </p>
                        </div>

                        {/* Nav */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <Link href="/knowledge/homl-ch9-unsupervised" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>← Previous</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Ch.9 Unsupervised Learning</p>
                                </div>
                            </Link>
                            <Link href="/knowledge" style={{ textDecoration: 'none' }}>
                                <div className="glass-panel" style={{ borderColor: `${accentColor}33`, cursor: 'pointer', textAlign: 'right' }}>
                                    <p style={{ margin: '0 0 0.25rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>↑ All Articles</p>
                                    <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.95rem' }}>Knowledge Hub</p>
                                </div>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
