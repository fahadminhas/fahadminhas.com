---
title: "Ensemble Learning: Random Forests, Boosting & Stacking"
summary: "BaggingClassifier(oob_score=True); RF max_features=sqrt; ExtraTrees splitter=random O(m) vs O(m log m); AdaBoost αⱼ=η·log((1−rⱼ)/rⱼ); GBT learning_rate=shrinkage, n_iter_no_change=10→92 trees, subsample=0.25 (Stochastic GB); HGB O(b·m) train, NaN/categorical native; StackingClassifier(final_estimator=LR)."
track: ML
book: "Hands-On Machine Learning"
chapter: 7
updated: 2026-04-01
---
Bagging: BaggingClassifier(n\_estimators=500, max\_samples=100, bootstrap=True, oob\_score=True) → oob\_score\_≈0.896 vs test 0.92. RF: max\_features=√n\_features; feature\_importances\_ = normalised weighted Gini reduction. AdaBoost: αⱼ=η·log((1−rⱼ)/rⱼ), sample weights wᵢ←wᵢ·exp(αⱼ) if wrong. GBT: GradientBoostingRegressor(n\_estimators=500, learning\_rate=0.1, subsample=0.25) + n\_iter\_no\_change=10 → early stop at 92 trees. HGB: HistGradientBoostingClassifier O(b·m) train, supports NaN/categoricals.

## Voting Classifiers

A voting classifier aggregates predictions from diverse base estimators. The key requirement is diversity — identical classifiers trained on identical data will make identical errors that don't cancel. Soft voting typically outperforms hard voting because it incorporates confidence information; a classifier that is 99% confident on a class outweighs one that is 51% confident.

### Hard Voting

Each classifier votes a class; majority wins

**Best when:** Diverse classifiers, roughly equal accuracy

Simple majority rule — no probability needed

### Soft Voting

Average predicted class probabilities; argmax wins

**Best when:** Classifiers that output calibrated probabilities

Usually outperforms hard voting; requires predict\_proba()

## Bagging, Pasting & Sampling Variants

Bootstrap aggregating (Bagging) trains each predictor on a bootstrap sample of m instances (drawn with replacement). Each bag contains ~63.2% unique instances. The ~37% not drawn form the out-of-bag (OOB) set — a free validation set. Predictions are aggregated by majority vote (classification) or mean (regression). Bagging reduces variance; bias is largely unchanged.

### Bagging

**Sampling:** Bootstrap (with replacement)

**Across:** Instances

Some instances repeated; ~63% unique per bag

### Pasting

**Sampling:** Without replacement

**Across:** Instances

No repeats; smaller effective diversity

### Random Patches

**Sampling:** Bootstrap

**Across:** Instances + Features

Sample both instances and features

### Random Subspaces

**Sampling:** All instances

**Across:** Features only

Good for high-dimensional data (images, text)

Out-of-Bag (OOB) Evaluation

Each tree sees ~63% of instances; the remaining ~37% are never used for training that tree. They form a natural held-out set. `oob_score=True` in BaggingClassifier computes this automatically. Example: oob\_score\_=0.896, test accuracy=0.92 — close enough that OOB is often a good substitute for a separate validation split.

## Random Forests & ExtraTrees

RF: `RandomForestClassifier(n_estimators=500, max_features='sqrt', oob_score=True, n_jobs=-1)`. Default max\_features: sqrt(n) for classification, n for regression. ExtraTrees: `ExtraTreesClassifier` — random threshold selection at each split eliminates sorted-feature overhead, O(m) per split vs O(m log m). Use cross-val to decide RF vs ExtraTrees.

Feature Importance — Iris Dataset Example

Importance = normalised weighted impurity reduction. Available via `feature_importances_`

Petal length

44.1%

Petal width

42.3%

Sepal length

10.1%

Sepal width

3.5%

## Boosting: AdaBoost & Gradient Boosting

Unlike bagging (parallel, variance reduction), boosting trains predictors sequentially. Each predictor attempts to correct the errors of its predecessor. The key trade-off: boosting reduces both bias and variance but is sensitive to noisy data (overfits outliers more than bagging). A learning rate (shrinkage) moderates each tree's contribution.

### AdaBoost

αⱼ = η · log((1 − rⱼ) / rⱼ)

Re-weight misclassified instances; each predictor focuses on predecessors' errors

sklearn: AdaBoostClassifier(base\_estimator=DecisionTreeClassifier(max\_depth=1))

### Gradient Boosting

hⱼ(x) fits ∇loss of ensemble so far

Fit each tree to the residual errors (pseudo-residuals) of the previous ensemble

learning\_rate = shrinkage; smaller → need more trees but generalises better

### Histogram-Based GB (HGB)

O(b × m) vs O(n × m × log m)

Bins continuous features into b bins; splits evaluated on histogram counts

sklearn HistGradientBoostingClassifier; supports NaN, categoricals natively

Early Stopping in Gradient Boosting

Set `n_iter_no_change=10` in GradientBoostingRegressor — training stops when val loss doesn't improve for 10 rounds. Example: n\_estimators=500 + early stopping → best at 92 trees. With `subsample=0.25` (Stochastic GB) each tree trains on a random 25% of instances — faster training, additional regularisation.

## Stacking (Stacked Generalisation)

`StackingClassifier(estimators=[('rf', rf), ('svm', svm)], final_estimator=LogisticRegression())`. Cross-validation prevents base predictors from overfitting to the blending training set. Stack multiple layers by feeding the blender's output into yet another meta-learner — diminishing returns after 2 layers in practice.

Layer 1: Base Predictors (Random Forest, SVM, etc.)

Blending Dataset (Out-of-fold predictions)

Layer 2: Meta-Learner (e.g. Logistic Regression)

## Mental Models

**1.** **Wisdom of crowds**

Aggregating many diverse, independent predictors almost always beats the best single predictor. The key word is diverse — correlated errors don't cancel out.

**2.** **Bagging reduces variance, not bias**

Bootstrap sampling creates diverse trees; averaging smooths out individual tree's variance. Bias is roughly unchanged. This is why it helps with high-variance models like deep trees.

**3.** **OOB evaluation is free cross-validation**

~37% of instances are never seen by each tree (out-of-bag). These form a natural validation set. Set oob\_score=True and you get a bias-corrected generalization estimate without a separate val split.

**4.** **Random Forests add feature randomness to bagging**

Each tree not only sees a bootstrap sample but also evaluates only √n features per split. This decorrelates the trees further — more diversity, bigger variance reduction.

**5.** **AdaBoost focuses on the hard examples**

Misclassified instances get higher weights in the next round. The ensemble ends up as a weighted vote where accurate-on-hard-instances classifiers have more influence. SAMME.R uses probabilities for softer weighting.

**6.** **Gradient Boosting = iterative residual fitting**

Each tree fits the negative gradient of the loss — for MSE, these are simply the residuals. The model improves by always correcting what the current ensemble got wrong.

**7.** **Learning rate is shrinkage**

Multiplying each tree contribution by a small η (e.g. 0.1) requires more trees but strongly regularises the model. Lower η + more trees (via early stopping) almost always beats high η + few trees.

**8.** **Stacking replaces averaging with learning**

Instead of averaging predictions, a meta-learner (blender) is trained on the base predictions. It can learn to trust some predictors more than others depending on the instance — more flexible than simple voting.

**Part of the HOML series.** These notes distil _Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow_ (3rd ed.) by Aurélien Géron. Ensemble methods — especially Gradient Boosted Trees — are the dominant approach in structured/tabular ML competitions.
