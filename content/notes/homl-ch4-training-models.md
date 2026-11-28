---
title: "Training Models: From Normal Equations to Regularised Regression"
summary: "Normal Equation θ̂=(XᵀX)⁻¹Xᵀy O(n²·⁴) vs SGD O(m) per epoch; learning rate scheduling (time_based, exponential, piecewise_constant); Ridge α closed-form vs SGD; Lasso automatic feature selection via subgradient; ElasticNet r mix; early stopping on val_loss plateau; sigmoid σ(t)=1/(1+e⁻ᵗ) log-loss; Softmax cross-entropy with ℓ₂ penalty."
track: ML
book: "Hands-On Machine Learning"
chapter: 4
updated: 2026-04-01
---
Normal Equation θ̂=(XᵀX)⁻¹Xᵀy is O(n²·⁴) — switch to SVD-based pseudo-inverse for stability. Batch GD O(m·n) per epoch; SGD O(1); Mini-batch O(b·n). Learning-rate schedules: power\_t or exponential decay. Polynomial features blow up as O(nᵈ) — use Pipeline+PolynomialFeatures. Ridge (L2) closed-form exists; Lasso (L1) needs coordinate descent. Logistic cross-entropy convex, no local minima. Softmax uses one-vs-rest or multinomial solver.

## Linear Regression: Two Paths to the Same Answer

Linear Regression seeks θ that minimises MSE(θ) = (1/m) Σ(θᵀxᵢ−yᵢ)². The Normal Equation delivers the global optimum in a single step: **θ̂ = (XᵀX)⁻¹Xᵀy**. In Scikit-Learn this is computed via the Moore–Penrose pseudo-inverse (SVD-based, numerically stable). Gradient descent approaches the same minimum iteratively using the gradient ∇ₜMSE(θ) = (2/m) Xᵀ(Xθ−y).

`np.linalg.pinv(X_b).dot(y)` computes the pseudo-inverse directly. Complexity: O(n²·⁴) for matrix inversion — prohibitive when n > ~100k features. For large n, prefer SGD or mini-batch GD. Scikit-Learn's `LinearRegression` uses LAPACK's SVD solver; `SGDRegressor` for online/large-scale.

## Gradient Descent: Three Flavours

All three variants follow θ ← θ − η·∇θ, differing only in which data they use to estimate the gradient. The learning rate η drives convergence: a learning schedule (e.g. η(t) = η₀/(1 + decay·t)) helps SGD converge without manually tuning a fixed rate.

### Batch GD

θ ← θ − η · (2/m) Xᵀ(Xθ−y)

**Speed:** Slow per step (full dataset)

**Memory:** O(m·n)

**Convergence:** Smooth, guaranteed convex

**Best for:** Small–medium datasets, precise minimum

### Stochastic GD

θ ← θ − η · 2xᵢᵀ(xᵢθ−yᵢ)

**Speed:** Very fast per step

**Memory:** O(1)

**Convergence:** Noisy, escapes local minima

**Best for:** Large datasets, online learning

### Mini-batch GD

θ ← θ − η · (2/b) Xbᵀ(Xbθ−y)

**Speed:** Fast, GPU-friendly

**Memory:** O(b·n)

**Convergence:** Balanced noise/stability

**Best for:** Default choice in practice

## Polynomial Regression & the Bias–Variance Trade-off

Use `Pipeline([('poly', PolynomialFeatures(degree=d, include_bias=False)), ('lin', LinearRegression())])`. Feature count explodes as O(n+d choose d) ≈ nᵈ/d! — beware for large n or d. Cross-validation learning curves: high bias → train/val both high; high variance → large train-val gap. Model error = Bias² + Variance + Irreducible.

### High Bias (Underfitting)

Training error ≈ Validation error, both high. Model too simple to capture the signal. Fix: increase complexity or add features.

### High Variance (Overfitting)

Training error low, Validation error high — large gap. Model memorises training noise. Fix: regularise, get more data, or simplify.

## Regularisation: Taming the Model

All four techniques constrain model complexity during training. Ridge and Lasso add a penalty term to the cost function; Elastic Net blends them; Early Stopping uses validation performance as an implicit regulariser. Always scale features before applying regularised models (the penalty is magnitude-dependent).

### Ridge (L2)

Penalty: α Σθⱼ²

Shrinks all weights smoothly toward zero; never exactly zero

**Key params:** α (strength) — Default go-to; differentiable everywhere

### Lasso (L1)

Penalty: α Σ|θⱼ|

Drives some weights to exactly zero → automatic feature selection

**Key params:** α (strength) — Prefer when many features are irrelevant

### Elastic Net

Penalty: r·α Σ|θⱼ| + (1−r)·α Σθⱼ²

Hybrid: some sparsity + groups correlated features

**Key params:** α, mix ratio r — Safer than pure Lasso with correlated features

### Early Stopping

Penalty: — (implicit)

Halt training when val error stops improving

**Key params:** patience / tolerance — Free regularisation; restore best weights on stop

## Logistic Regression & Softmax

Sklearn's `LogisticRegression(C=1/α)` — note C is the inverse of regularisation strength. Solver options: liblinear (L1/L2, small data), lbfgs (L2, fast), saga (all penalties, large data). For multiclass: `multi_class='multinomial'` (Softmax) vs `'ovr'` (one-vs-rest). Predict probabilities with `predict_proba()`.

### Sigmoid (Binary)

σ(t) = 1 / (1 + e⁻ᵗ)

Output ∈ (0,1). Threshold at 0.5 by default; tune separately for precision/recall balance.

### Softmax (Multi-class)

p̂ₖ = exp(sₖ) / Σⱼ exp(sⱼ)

Probabilities sum to 1. Cross-entropy loss = −Σₖ yₖ log(p̂ₖ). Mutually exclusive classes only.

## Mental Models

**1.** **Normal Equation = one-shot solve**

No iterations, no learning rate, just matrix algebra. Fast if n < ~100k features; memory-bound beyond that.

**2.** **Gradient Descent flavours trade speed vs noise**

Batch is precise but slow. SGD is noisy but fast. Mini-batch is the Goldilocks default — use it.

**3.** **Learning rate is everything in SGD**

Too high → diverge. Too low → glacial. Use a schedule: high early, decay later.

**4.** **Bias–variance is the fundamental tension**

Underfitting = high bias (model too simple). Overfitting = high variance (model too complex). Regularisation buys variance reduction at the cost of a little bias.

**5.** **Ridge for shrinkage, Lasso for sparsity**

If you have 200 features and suspect only 20 matter, Lasso will zero out the rest automatically. Otherwise Ridge or Elastic Net.

**6.** **Logistic regression outputs probability, not class**

The sigmoid maps any real number to (0,1). Threshold at 0.5 by default, but you can tune the threshold separately from the model.

**7.** **Softmax extends logistic to K classes**

Each class gets its own score vector; softmax normalises to a probability distribution. Trained with cross-entropy loss.

**Part of the HOML series.** These notes distil _Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow_ (3rd ed.) by Aurélien Géron. Chapter 4 lays the mathematical groundwork that powers every supervised model in later chapters.
