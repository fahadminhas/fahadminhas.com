---
title: "Support Vector Machines: The Art of Maximum Margin"
summary: "Primal objective: minimise ½‖w‖² s.t. t⁽ⁱ⁾(wᵀx⁽ⁱ⁾+b)≥1. Soft margin adds slack C·Σζ. Dual unlocks K(a,b)=φ(a)ᵀφ(b): Linear K=aᵀb, Polynomial K=(γaᵀb+r)^d, Gaussian RBF K=exp(−γ‖a−b‖²). Predictions via support vectors only: ŷ=sign(Σα̂⁽ⁱ⁾t⁽ⁱ⁾K(x⁽ⁱ⁾,x⁽ⁿ⁾)+b̂). LinearSVC O(m×n), SVC O(m²–m³×n)."
track: ML
book: "Hands-On Machine Learning"
chapter: 5
updated: 2026-04-01
---
Hard-margin: minimise ½‖w‖² s.t. tᵢ(wᵀxᵢ+b)≥1. Soft-margin: add slack ξᵢ≥0, penalise Σξᵢ with C. Dual formulation: maximise Σαᵢ − ½ΣᵢΣⱼαᵢαⱼtᵢtⱼxᵢᵀxⱼ. Kernel trick: replace xᵢᵀxⱼ with K(xᵢ,xⱼ). LinearSVC O(m×n); SVC O(m²·n)–O(m³·n). Scale features. SVR: minimise ½‖w‖² s.t. |yᵢ−ŷᵢ|≤ε+ξᵢ.

## Large Margin Classification

The hard-margin SVM seeks the hyperplane wᵀx+b=0 that maximises the geometric margin 2/‖w‖ subject to every training instance satisfying tᵢ(wᵀxᵢ+b)≥1. This is equivalent to minimising ½‖w‖². The instances lying exactly on the margin boundaries (tᵢ(wᵀxᵢ+b)=1) are the **support vectors** — the decision function depends on these alone.

Hard-margin assumptions: data is linearly separable and outlier-free. Sensitive to a single outlier that forces the margin to near-zero. Practical consequence: always use soft-margin (SVC with C). The bias term b is found from the KKT conditions: b = (1/n\_sv) Σ\_i∈sv (tᵢ − wᵀxᵢ).

### Hard Margin

Zero misclassification allowed. Requires linearly separable data. One outlier can ruin the margin entirely. Not practical for noisy real-world data.

### Soft Margin (C)

Allows violations with slack variables ξᵢ. C penalises violations — low C = wide margin + more errors, high C = narrow margin + fewer errors. Use cross-val to tune C.

**⚠ Always scale features before training an SVM.** SVMs are sensitive to feature scale — a feature with range \[0, 10000\] will dominate margin calculations over one with range \[0, 1\]. Use `StandardScaler` or `MinMaxScaler` inside a Pipeline.

## The Kernel Trick

The dual form of the SVM depends on training instances only through dot products xᵢᵀxⱼ. Replacing this with a kernel function K(xᵢ, xⱼ) = φ(xᵢ)ᵀφ(xⱼ) implicitly computes dot products in a transformed space φ without ever computing φ explicitly. Mercer's theorem guarantees this works for any positive semi-definite kernel.

### Linear Kernel

K(a,b) = aᵀb

**Use when:** Linearly separable data, large datasets

**Key params:** C

Use LinearSVC — much faster O(m×n)

### Polynomial Kernel

K(a,b) = (γaᵀb + r)ᵈ

**Use when:** Polynomial feature relationships

**Key params:** degree d, coef0 r, C

coef0 controls high vs. low degree influence

### RBF / Gaussian Kernel

K(a,b) = exp(−γ‖a−b‖²)

**Use when:** Default choice for unknown structure

**Key params:** γ (1/2σ²), C

High γ = narrow bell → overfitting risk

### Sigmoid Kernel

K(a,b) = tanh(γaᵀb + r)

**Use when:** Neural-network-like decision boundaries

**Key params:** γ, coef0 r, C

Less common; behaves like 2-layer NN

## LinearSVC vs. SVC: Complexity Trade-offs

LinearSVC exploits the dual and primal formulations for linear kernels — training scales as O(m×n). SVC (via libsvm) must solve a quadratic programming problem that scales between O(m²·n) and O(m³·n) depending on implementation. For m > ~10k instances, LinearSVC is strongly preferred for linear boundaries; for non-linear, consider kernel approximations (RBFSampler + SGD).

### LinearSVC

Train: O(m × n)

**Predict:** O(n) | **Kernels:** Linear only

Best for large/sparse

### SVC (linear)

Train: O(m² × n) – O(m³ × n)

**Predict:** O(n\_sv × n) | **Kernels:** Linear + kernels

Slow when m > ~10k

### SVC (RBF)

Train: O(m² × n) – O(m³ × n)

**Predict:** O(n\_sv × n) | **Kernels:** Any kernel

n\_sv ≈ 20–60% of m

## SVM Regression

SVR objective: minimise ½‖w‖² subject to |yᵢ−(wᵀxᵢ+b)|≤ε+ξᵢ, ξᵢ≥0. Sklearn: `SVR(kernel='rbf', C=1.0, epsilon=0.1)`. `LinearSVR` for linear kernel + large datasets. Set ε ≈ noise level in labels. Scale features as always.

ε-Insensitive Tube

Points inside the tube: **no penalty**. Points outside by δ: penalty = δ (L1-style). The tube width 2ε is a hyperparameter — wider tube = more tolerance = simpler model. Narrowing ε raises sensitivity to residuals.

## Hyperparameter Guide

C

Low C = wide margin (more violations allowed). High C = hard margin (few violations). Controls bias–variance trade-off.

💡 Start at 1.0; tune via cross-val. Use smaller C when data is noisy.

γ (RBF)

Low γ = wide Gaussian bell → smoother boundary. High γ = narrow bell → complex boundary, overfits.

💡 If overfit: lower γ. If underfit: raise γ. Always scale features first.

degree (Poly)

Controls curve complexity. Degree 2–5 typical; higher risks overfitting.

💡 Combine with small C for regularisation. Use grid search.

ε (Regression)

Half-width of insensitive tube. Points inside tube incur no penalty.

💡 Set ≈ expected noise level in labels.

## Mental Models

**1.** **The street analogy**

SVM finds the widest road between two classes. The road edges are the margin; the support vectors are the houses right on the kerb. Wider road = better generalisation.

**2.** **C is the tolerance dial**

High C: "I refuse to misclassify anything, even if the margin shrinks." Low C: "Allow some errors to keep the margin wide." Low C regularises more.

**3.** **Kernels are feature space teleporters**

The kernel trick computes dot products in a transformed (potentially infinite-dimensional) space without ever computing the transformation explicitly. O(1) extra cost.

**4.** **RBF γ = bell width**

Each support vector casts a Gaussian "vote." High γ = tight votes (complex boundary). Low γ = broad votes (smooth boundary). Think of it as the reach of each training instance.

**5.** **Scale before SVM, always**

SVMs are not scale-invariant. An unscaled feature with range \[0, 10000\] dominates the margin computation. StandardScaler first, every time.

**6.** **SVMs do not output probabilities natively**

Platt scaling (probability=True in sklearn) adds a logistic layer post-hoc — but it is slow and cross-validated internally. For probabilities, Logistic Regression is often faster.

**7.** **Regression SVMs flip the objective**

Instead of maximising the margin between classes, SVR tries to fit as many points as possible inside the ε-tube. Points outside the tube are the "support vectors" that define the regression line.

**Part of the HOML series.** These notes distil _Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow_ (3rd ed.) by Aurélien Géron. SVMs are particularly strong on small-to-medium datasets with well-defined class boundaries.
