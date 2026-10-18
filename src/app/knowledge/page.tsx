'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

// ─── Category Definitions ────────────────────────────────────────────────────

type Category = 'All' | 'AI Engineering' | 'Data & Systems' | 'Machine Learning' | 'Public Analysis';

const CATEGORIES: { label: Category; color: string; description: string }[] = [
    { label: 'All', color: 'var(--text-secondary)', description: 'Everything' },
    { label: 'AI Engineering', color: 'var(--accent-blue)', description: 'RAG, inference, LLM pipelines, edge AI' },
    { label: 'Machine Learning', color: '#10b981', description: 'Algorithms, model architecture, theory' },
    { label: 'Data & Systems', color: 'var(--accent-purple)', description: 'ETL, infrastructure, cost modeling' },
    { label: 'Public Analysis', color: '#f59e0b', description: 'Real-world datasets, civic tech, trends' },
];

// ─── Article Data ─────────────────────────────────────────────────────────────

const ARTICLES = [
    {
        slug: 'homl-ch1-ml-landscape',
        title: 'The Machine Learning Landscape: A Map Before the Journey',
        tag: 'HOML · Ch.1',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: true,
        summary: {
            Layman: 'A clear, readable breakdown of what machine learning actually is, the different types of ML systems, what goes wrong when building them, and how engineers test them before trusting them with real decisions.',
            Reviewer: 'Chapter 1 reading notes from Géron\'s Hands-On ML (3rd ed.) — covering the taxonomy of learning systems, the canonical failure modes, and validation strategy, distilled into curated insight rather than a chapter summary.',
            Engineer: 'A structured treatment of the three ML classification axes (supervision type, learning cadence, generalisation strategy), the seven failure modes with mitigation strategies, and the train/validation/test split discipline including holdout validation, cross-validation, and data mismatch handling.',
        },
        readTime: '14 min read',
    },
    {
        slug: 'homl-ch2-end-to-end',
        title: 'From Raw Data to Deployed Model: The End-to-End ML Playbook',
        tag: 'HOML · Ch.2',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'What does it actually look like to build a machine learning model from scratch? This article walks the complete journey — from a business problem to a deployed prediction system — using California housing prices as the example.',
            Reviewer: 'A full end-to-end walkthrough of a supervised regression problem: problem framing, stratified sampling, EDA with correlation analysis, preprocessing pipeline design, model benchmarking via k-fold CV, GridSearchCV fine-tuning, and confidence-interval test-set evaluation.',
            Engineer: 'Canonical ML project lifecycle: stratified train/test split → ColumnTransformer pipeline (log transforms, ratio features, ClusterSimilarity, OneHotEncoder) → LinearRegression / DecisionTree / RandomForest CV benchmarking → GridSearchCV / RandomizedSearchCV → 95% bootstrap CI on final test RMSE → joblib deployment.',
        },
        readTime: '16 min read',
    },
    {
        slug: 'homl-ch3-classification',
        title: 'Classification: Beyond Accuracy — The Full Evaluator\'s Toolkit',
        tag: 'HOML · Ch.3',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'Why accuracy is a terrible measure for most classifiers, and what to use instead. This article walks through the full toolkit — confusion matrices, precision, recall, F1, ROC curves — using MNIST handwritten digits as the playground.',
            Reviewer: 'Chapter 3 distilled: the MNIST dataset as a pedagogical vehicle for binary, multiclass, multilabel, and multioutput classification. The chapter\'s real contribution is its thorough treatment of evaluation metrics and the insight that accuracy systematically misleads on imbalanced datasets.',
            Engineer: 'SGDClassifier binary classification with cross_val_predict; confusion matrix TP/FP/FN/TN; precision_score=0.837, recall=0.651, f1=0.733; precision_recall_curve + ROC + AUC; RandomForest PR AUC=0.998 vs SGD=0.960; OvR/OvO strategies; multilabel with KNN + ClassifierChain; multioutput image denoising.',
        },
        readTime: '15 min read',
    },
    {
        slug: 'homl-ch4-training-models',
        title: 'Training Models: From Normal Equations to Regularised Regression',
        tag: 'HOML · Ch.4',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'Two roads lead to a trained model — solve it mathematically in one shot, or nudge it step-by-step downhill. This article unpacks both routes, shows why polynomial curves overfit, and explains how Ridge, Lasso, and Elastic Net act as guardrails against runaway complexity.',
            Reviewer: 'Chapter 4 distilled: closed-form Normal Equation vs iterative Gradient Descent variants (Batch, SGD, Mini-batch); polynomial regression and the bias-variance decomposition; L2/L1/combined regularisation with the Elastic Net compromise; early stopping; and the bridge from linear to logistic to softmax regression.',
            Engineer: 'Normal Equation θ̂=(XᵀX)⁻¹Xᵀy O(n²·⁴) vs SGD O(m) per epoch; learning rate scheduling (time_based, exponential, piecewise_constant); Ridge α closed-form vs SGD; Lasso automatic feature selection via subgradient; ElasticNet r mix; early stopping on val_loss plateau; sigmoid σ(t)=1/(1+e⁻ᵗ) log-loss; Softmax cross-entropy with ℓ₂ penalty.',
        },
        readTime: '17 min read',
    },
    {
        slug: 'homl-ch5-svm',
        title: 'Support Vector Machines: The Art of Maximum Margin',
        tag: 'HOML · Ch.5',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'SVMs don\'t just draw any dividing line between classes — they find the widest possible street between them. This article unpacks the margin concept, explains why the kernel trick is mathematical magic, and shows when to use SVMs over other classifiers.',
            Reviewer: 'Chapter 5 distilled: hard vs soft margin (the C trade-off), nonlinear classification via polynomial and RBF kernels, the primal/dual formulation, and why the kernel trick makes high-dimensional feature mapping computationally tractable. Plus SVM regression with the ε-insensitive tube.',
            Engineer: 'Primal objective: minimise ½‖w‖² s.t. t⁽ⁱ⁾(wᵀx⁽ⁱ⁾+b)≥1. Soft margin adds slack C·Σζ. Dual unlocks K(a,b)=φ(a)ᵀφ(b): Linear K=aᵀb, Polynomial K=(γaᵀb+r)^d, Gaussian RBF K=exp(−γ‖a−b‖²). Predictions via support vectors only: ŷ=sign(Σα̂⁽ⁱ⁾t⁽ⁱ⁾K(x⁽ⁱ⁾,x⁽ⁿ⁾)+b̂). LinearSVC O(m×n), SVC O(m²–m³×n).',
        },
        readTime: '12 min read',
    },
    {
        slug: 'homl-ch6-decision-trees',
        title: 'Decision Trees: White-Box Models That Ask Questions',
        tag: 'HOML · Ch.6',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'Decision trees classify by asking a sequence of yes/no questions — transparent, human-readable models. But a single tree is fragile and overfits. This article explains how CART grows trees, what Gini impurity means, and why these limitations motivate Random Forests.',
            Reviewer: 'Chapter 6 distilled: CART algorithm (greedy splits on Gini/entropy), the Iris tree walkthrough with probability estimation, regularisation via max_depth/min_samples_leaf, regression trees minimising MSE, axis-aligned boundary limitations, and the high-variance problem that motivates ensembles.',
            Engineer: 'CART: J(k,tₖ)=mₗ/m·Gₗ+mᵣ/m·Gᵣ where Gᵢ=1−Σpᵢ,ₖ². Training O(n·m·log m); prediction O(log₂m). Regularisation: max_depth, max_features, max_leaf_nodes, min_samples_split, min_samples_leaf. Regression CART minimises MSE. Key limits: axis-aligned boundaries (→PCA), high variance (→Random Forests). Greedy is NP-complete-globally-optimal.',
        },
        readTime: '11 min read',
    },
    {
        slug: 'homl-ch8-dimensionality-reduction',
        title: 'Dimensionality Reduction: PCA, Manifolds & the Curse of Dimensions',
        tag: 'HOML · Ch.8',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'High-dimensional data is overwhelming and slow to model. PCA finds the directions where data varies most and keeps only those — compressing 1000 features down to 50 while preserving the essential pattern. Non-linear methods like LLE go further, unfolding curved manifold structures that a straight-line projection would destroy.',
            Reviewer: 'Chapter 8 covers the curse of dimensionality and the manifold hypothesis, PCA via SVD (explained variance ratio, n_components=0.95 auto-selection), Incremental and Randomised PCA, Kernel PCA (RBF/poly), Locally Linear Embedding, Random Projections (Johnson–Lindenstrauss), and when to use each based on data geometry and scale.',
            Engineer: 'PCA: SVD X=UΣVᵀ; W_d = first d columns of V; X_reduced=X·W_d. sklearn PCA(n_components=0.95). IncrementalPCA for out-of-core. RandomizedSVD O(m·d·log d). KernelPCA(kernel="rbf", gamma=0.04). LLE: k-NN graph + constrained QP O(m·d²). GaussianRandomProjection(n_components="auto", eps=0.1) via JL lemma.',
        },
        readTime: '13 min read',
    },
    {
        slug: 'homl-ch9-unsupervised',
        title: 'Unsupervised Learning: K-Means, DBSCAN & Gaussian Mixture Models',
        tag: 'HOML · Ch.9',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'No labels? No problem. K-Means groups points into K clusters by iteratively finding centroids. DBSCAN finds clusters of any shape by looking at local density — and automatically flags outliers. Gaussian Mixture Models assign each point a soft probability of belonging to each cluster. All three power anomaly detection and semi-supervised learning.',
            Reviewer: 'Chapter 9 covers K-Means (Lloyd + K-Means++, inertia, silhouette scores, mini-batch variant), DBSCAN (core/border/noise points, density-reachability, outlier detection), GMMs (EM algorithm, covariance types, AIC/BIC for model selection), hierarchical clustering, image segmentation, and semi-supervised learning via cluster label propagation.',
            Engineer: 'KMeans(init="k-means++", n_init=10): inertia_=Σ min_k ‖xᵢ−μₖ‖². Silhouette: (b−a)/max(a,b). DBSCAN(eps=ε, min_samples): O(m·log m) with k-d tree; labels_=-1 = noise. GaussianMixture(n_components=K, covariance_type="full"): EM; score()=log-likelihood; BIC=k·ln(m)−2ln(L̂) for K selection. AgglomerativeClustering(linkage="ward").',
        },
        readTime: '14 min read',
    },
    {
        slug: 'homl-ch10-neural-networks',
        title: 'Neural Networks with Keras: MLPs, Backpropagation & the Deep Learning Toolkit',
        tag: 'HOML · Ch.10',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'Neural networks stack layers of artificial neurons to learn arbitrarily complex patterns. Chapter 10 explains how backpropagation trains them (the chain rule applied at massive scale), why ReLU became the default activation function, and how Keras lets you build and train serious networks in under 20 lines of code.',
            Reviewer: 'Chapter 10 opens Part II of HOML: Perceptron → MLP → backprop via autodiff; activation functions (ReLU, sigmoid, softmax, tanh); Keras Sequential and Functional APIs; compile/fit/evaluate; key callbacks (ModelCheckpoint, EarlyStopping, TensorBoard); and hyperparameter tuning with Keras Tuner. Grounds every concept in Fashion-MNIST and California Housing examples.',
            Engineer: 'MLP: aˡ=σ(Wˡaˡ⁻¹+bˡ). Backprop: δˡ=((Wˡ⁺¹)ᵀδˡ⁺¹)⊙σ′(zˡ); ∂L/∂Wˡ=δˡ(aˡ⁻¹)ᵀ. Adam: m_hat/(√v_hat+ε). BatchNorm: z_hat=(z−μ)/σ; γ,β learnable. keras.Sequential + compile(optimizer="adam", loss="sparse_categorical_crossentropy") + fit(callbacks=[EarlyStopping(patience=10, restore_best_weights=True), ModelCheckpoint(save_best_only=True)]).',
        },
        readTime: '16 min read',
    },
    {
        slug: 'homl-ch7-ensemble',
        title: 'Ensemble Learning: Random Forests, Boosting & Stacking',
        tag: 'HOML · Ch.7',
        tagColor: '#10b981',
        category: 'Machine Learning' as Category,
        featured: false,
        summary: {
            Layman: 'A single decision tree is fragile. Ensemble methods fix this by training many models and combining their votes. This article explains Random Forests (diverse trees via bootstrap + feature subsampling), AdaBoost (focus on hard examples), Gradient Boosting (patch residual errors iteratively), and Stacking (let a meta-learner decide how to combine predictions).',
            Reviewer: 'Chapter 7 distilled: hard vs soft voting, bagging/pasting with OOB evaluation (oob_score_=0.896), Random Patches/Subspaces, RandomForest with √n features per split, ExtraTrees, feature importance via weighted Gini reduction, AdaBoost SAMME/SAMME.R, Gradient Boosting with shrinkage + early stopping, Histogram-Based GBT O(b×m), and Stacking with a blender.',
            Engineer: 'BaggingClassifier(oob_score=True); RF max_features=sqrt; ExtraTrees splitter=random O(m) vs O(m log m); AdaBoost αⱼ=η·log((1−rⱼ)/rⱼ); GBT learning_rate=shrinkage, n_iter_no_change=10→92 trees, subsample=0.25 (Stochastic GB); HGB O(b·m) train, NaN/categorical native; StackingClassifier(final_estimator=LR).',
        },
        readTime: '15 min read',
    },
    {
        slug: 'ddia-ch1-data-systems-tradeoffs',
        title: 'Trade-offs in Data Systems Architecture',
        tag: 'DDIA · Ch.1',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'Modern applications are built from a mix of databases, caches, search indexes, and message queues — each optimised for a different job. This article maps the territory: what makes an app "data-intensive," why analytical and operational systems have opposite needs, how ETL pipelines and data warehouses work, and the honest trade-offs between cloud services and self-hosting.',
            Reviewer: 'Chapter 1 of DDIA 2nd ed. distilled: the data-intensive vs compute-intensive distinction, the five standard building blocks (DB/cache/search/stream/batch), OLTP vs OLAP access patterns and the 7-property comparison, data warehousing and ETL, the evolution to data lakes and the sushi principle, systems of record vs derived data, and the cloud vs self-hosting spectrum including cloud-native disaggregated storage/compute architecture.',
            Engineer: 'OLTP: point queries, GB–TB, fixed query set, current state. OLAP: scans + aggregation, TB–PB, ad-hoc SQL, event history. ETL: extract from OLTP → transform (dbt/Spark) → load into columnar warehouse (Snowflake/BigQuery). ELT flips transform/load order. Data lake: raw files (Avro/Parquet) in object storage, schema-on-read, no imposed model, sushi principle. System of record = normalised source of truth. Derived data = indexes/caches/warehouses — regeneratable. Cloud-native: disaggregated S3 + ephemeral compute, multi-tenant, no virtual block devices.',
        },
        readTime: '16 min read',
    },
    {
        slug: 'ddia-ch2-nonfunctional-requirements',
        title: 'Defining Nonfunctional Requirements',
        tag: 'DDIA · Ch.2',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'What makes a system truly reliable, fast, and scalable — and how engineers measure those properties in the real world. This article covers why the Twitter home timeline problem is a masterclass in trade-offs, how to think about latency percentiles, the difference between hardware and software faults, and why configuration changes cause more outages than hardware ever does.',
            Reviewer: 'Chapter 2 of DDIA 2nd ed. distilled: functional vs nonfunctional requirements, the social network fan-out case study (pull-on-read vs materialised timelines, celebrity hybrid), latency decomposition (service time + queueing + network), percentile metrics (p50/p95/p99/p999), tail latency amplification, SLOs vs SLAs, fault vs failure distinction, SPOF elimination, hardware vs software fault characteristics, and human error as the leading cause of outages.',
            Engineer: 'Load parameter modelling (5,800 posts/sec avg, 150k/sec peak; 2M timeline reads/sec; 75 avg fan-out); fan-out write amplification vs read amplification trade-off; materialized view maintenance; p999 tail amplification across N parallel calls (1−0.99^100 ≈ 0.63); HdrHistogram/t-digest for correct percentile aggregation; metastable failures and retry storms; exponential back-off, circuit breaker, load shedding, back-pressure patterns; hardware MTTF rates (HDD 2–5%/yr, SSD 0.5–1%/yr); chaos engineering and blameless post-mortems.',
        },
        readTime: '14 min read',
    },
    {
        slug: 'ddia-ch3-data-models',
        title: 'Data Models and Query Languages: Relational, Document, Graph, and Beyond',
        tag: 'DDIA · Ch.3',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'Every data model you choose is a bet. This article maps the core options — relational tables, JSON documents, graph vertices and edges, and immutable event logs — explaining what each model is optimised for, when to use which, and why the right query language makes a hard problem easy and the wrong one makes it brutal.',
            Reviewer: 'Chapter 3 of DDIA 2nd ed. distilled: the object-relational impedance mismatch and ORM failure modes, document model locality vs join limitations, normalisation/denormalisation as a read-write performance trade-off (with the Twitter timeline as a worked case study), star/snowflake/OBT analytics schemas, schema-on-read vs schema-on-write, property graphs and the Cypher query language, triple-stores and SPARQL, GraphQL\'s deliberate constraints, and event sourcing/CQRS as a write-optimised architecture with derived materialised views.',
            Engineer: 'Relational: declarative SQL, query optimiser, N+1 ORM hazard, JOIN vs denormalise trade-off. Document: JSON locality for one-to-many trees; MongoDB $lookup for many-to-many; schema-on-read vs ALTER TABLE migration cost. Graph: property graph (vertices+edges, jsonb properties, tail/head indexes); Cypher MATCH with *0.. variable-depth traversal vs 31-line SQL WITH RECURSIVE CTE; triple-store (subject–predicate–object); SPARQL. GraphQL: intentionally no recursive queries, no arbitrary search — client-defined JSON shape over any backend. Event sourcing: append-only event log → deterministic materialised views (projections/read models); CQRS; events named past-tense; command validated before becoming fact; advantages — auditability, reversibility, high write throughput; trade-offs — eventual consistency, external dependency non-determinism.',
        },
        readTime: '22 min read',
    },
    {
        slug: 'ddia-ch4-storage-retrieval',
        title: 'Storage and Retrieval: How Databases Really Work Under the Hood',
        tag: 'DDIA · Ch.4',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'Where does data actually go when you save it to a database, and how does it get found again so fast? This article walks through the two storage engine families powering every major database — log-structured engines like Cassandra and RocksDB, and B-tree engines like PostgreSQL and MySQL — then explains how analytical databases store data column-by-column to run billion-row aggregations in seconds.',
            Reviewer: 'Chapter 4 of DDIA 2nd ed. distilled: hash indexes and their RAM constraints, SSTables with sparse indexes, LSM-trees (WAL → memtable → SSTable flush → background compaction, Bloom filters, size-tiered vs leveled strategies), B-tree internals (fixed-size pages, branching factor, WAL, copy-on-write), a structured B-tree vs LSM-tree comparison across eight dimensions, secondary index variants (clustered, covering, multidimensional, inverted, vector), in-memory databases, column-oriented storage with bitmap compression, vectorised query execution, OLAP cubes, full-text inverted indexes, and vector indexes (IVF, HNSW) for semantic search.',
            Engineer: 'Log-structured: append-only log → hash index (key→byte offset) → SSTable (sorted, sparse index, compressed blocks) → LSM-tree (WAL + red-black tree memtable → SSTable flush → mergesort compaction, tombstones, Bloom filters, size-tiered vs leveled compaction). B-trees: fixed pages 4–16 KiB, branching factor ~500, O(log n), WAL, copy-on-write variant (LMDB). B-tree vs LSM-tree: write amplification, fragmentation, sequential vs random I/O, read latency. Index types: clustered (InnoDB PK), covering/included-cols (index-only scan), R-trees (PostGIS), inverted index (Lucene SSTable-like postings list + GIN), vector (IVF centroid clustering, HNSW hierarchical graph, pgvector/FAISS). Column storage: bitmap encoding, RLE, sort order as index, LSM-structured bulk writes, JIT compilation vs vectorised processing, OLAP cubes as materialised aggregates.',
        },
        readTime: '26 min read',
    },
    {
        slug: 'ddia-ch5-encoding-evolution',
        title: 'Encoding and Evolution: How Data Survives Schema Changes',
        tag: 'DDIA · Ch.5',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'Every application changes over time — new fields added, old ones removed. But data stored in a database doesn\'t update automatically when code does. This article explores how encoding formats like JSON, Protocol Buffers, and Apache Avro help (or hurt) your ability to safely evolve systems where old and new code must coexist — and the four main ways data flows between services in the real world.',
            Reviewer: 'Chapter 5 of DDIA 2nd ed. distilled: backward vs forward compatibility and why rolling upgrades make both mandatory; encoding format taxonomy from language-specific serialisers to JSON/XML/CSV to binary schema-driven formats; schema evolution rules for Protocol Buffers (field tags) and Avro (writer/reader schema resolution); the four dataflow modes (databases, REST/RPC, workflow engines, message brokers); the five fundamental problems with RPC; durable execution frameworks (Temporal, Restate); event-driven architectures with message brokers and the actor model.',
            Engineer: 'Backward compat: new code reads old data. Forward compat: old code reads new data. Rolling upgrades require both. Encoding: language-specific (avoid), JSON/XML (type ambiguity, optional schema), MessagePack (modest binary saving, no schema), Protocol Buffers (field tags in wire format, varint encoding, ~33 bytes; add/remove optional fields safely; never reuse tags; reserved tag numbers), Apache Avro (no tags, 32 bytes, writer+reader schema resolved by field name; only add/remove fields with defaults; dynamically generated schemas; object container files / schema registry / connection negotiation). Dataflow: databases (data outlives code; forward compat during rolling upgrades; archival → Avro/Parquet), REST/gRPC (server-first upgrades; backward compat on requests, forward on responses; URL versioning or Accept header), workflow engines (durable execution = WAL-logged RPC calls replayed deterministically; non-determinism prohibited; deploy new version for new invocations), message brokers (queue vs pub-sub; Kafka/RabbitMQ/Kinesis; Avro+schema registry; preserve unknown fields on re-publish).',
        },
        readTime: '24 min read',
    },
    {
        slug: 'ddia-ch6-replication',
        title: 'Replication: Keeping Copies in Sync Across a Distributed System',
        tag: 'DDIA · Ch.6',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'Why do databases keep multiple copies of your data, and why is it so hard to keep them all in sync? This article walks through single-leader, multi-leader, and leaderless replication — the three main strategies for distributing data across servers — and explains the strange consistency anomalies that can emerge when copies fall out of step.',
            Reviewer: 'Chapter 6 of DDIA 2nd ed. distilled: the three replication algorithms (single-leader, multi-leader, leaderless/Dynamo-style), replication log types (statement-based, WAL shipping, logical/row-based), the five consistency models (eventual, read-your-writes, monotonic reads, consistent prefix reads, linearizability), conflict detection and resolution strategies (conflict avoidance, LWW, manual/sibling merge, CRDTs, Operational Transformation), and the real-world failure modes including split brain, STONITH, and the GitHub auto-increment incident.',
            Engineer: 'Single-leader: sync/async/semi-sync replication; follower setup (snapshot + LSN/binlog coords + catch-up); failover failure modes (split-brain, STONITH, write discard, GitHub auto-increment key collision); replication log types (statement-based nondeterminism, WAL shipping storage-engine coupling, logical/row-based + CDC). Lag anomalies: read-your-writes (read from leader for own data), monotonic reads (hash user→replica), consistent prefix reads (same-shard causal writes). Multi-leader: geo-distributed, offline-first/sync engines, real-time collab; topologies (circular/star/all-to-all); conflict resolution (avoidance, LWW, siblings, CRDTs, OT). Leaderless: Dynamo-style (Riak, Cassandra); quorum reads/writes w+r>n; read repair, hinted handoff, anti-entropy; sloppy quorums; version vectors for concurrent write detection.',
        },
        readTime: '28 min read',
    },
    {
        slug: 'ddia-ch7-sharding',
        title: 'Sharding: Splitting a Dataset Across Many Machines',
        tag: 'DDIA · Ch.7',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'When a database grows too large for one machine, you split it into smaller pieces — shards — and store each piece on a different server. This article explains how databases decide which record goes to which shard, how they keep the load balanced as the dataset grows, and why searching by anything other than the main key becomes surprisingly complicated.',
            Reviewer: 'Chapter 7 of DDIA 2nd ed. distilled: sharding as the horizontal scaling tool of last resort; the four sharding algorithms (key-range, hash/fixed-shards, hash-range, consistent hashing); skewed workloads and hot-key mitigation strategies; automatic vs. manual rebalancing trade-offs; the three request routing approaches (any-node/gossip, routing tier/ZooKeeper, client-side/Raft); sharding for multitenancy (resource/permission isolation, cell-based architecture, GDPR compliance); and the two secondary index strategies (local/document-partitioned vs. global/term-partitioned) with their scatter/gather vs. distributed-write cost trade-offs.',
            Engineer: 'Partition key selection (cardinality, distribution, access pattern alignment). Key-range sharding: pre-splitting, split-on-size/throughput trigger, merge on shrink, B-tree analogy. Hash sharding: hash(key) % N problem → fixed shard count (hash(key) % S, track shard→node separately), whole-shard migration. Hash-range sharding: hash space [0, 2³²) divided into contiguous ranges, adaptive splitting (Cassandra/ScyllaDB/DynamoDB/YugabyteDB). Consistent hashing variants: rendezvous/HRW, jump consistent hash. Hot-key mitigations: key randomisation (100 virtual keys, read fan-out cost), composite prefix for time-series, dedicated shard, adaptive capacity (DynamoDB). Rebalancing: auto (cascade failure risk under combined load + failover) vs. manual-commit (Couchbase/Riak) vs. pre-emptive. Request routing: gossip (Riak), ZooKeeper/etcd (HBase/SolrCloud/MongoDB), embedded Raft (Kafka/YugabyteDB/TiDB/ScyllaDB). Local (scatter/gather reads, single-shard writes) vs. global secondary indexes (single-shard reads, multi-shard async writes; stale reads in DynamoDB GSI).',
        },
        readTime: '24 min read',
    },
    {
        slug: 'ddia-ch8-transactions',
        title: 'Transactions: The Safety Net That Makes Concurrent Databases Sane',
        tag: 'DDIA · Ch.8',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'When ten users simultaneously edit the same database, things can go very wrong without coordination. Transactions provide the safety net: each one is atomic (all-or-nothing), and isolation levels control how much one transaction can see of another\'s in-progress work. This article maps out all the ways concurrent database access can go wrong — and how each isolation level fixes them.',
            Reviewer: 'Ch.8 of DDIA 2nd ed.: ACID properties (with the caveat that "C" is an application concern), the full anomaly taxonomy (dirty reads/writes, lost updates, read skew, write skew, phantoms), MVCC and snapshot isolation visibility rules, lost-update prevention strategies, and the three mechanisms for serializability: actual serial execution, 2PL, and SSI.',
            Engineer: 'Isolation level semantics (read uncommitted → read committed → snapshot isolation → serializable), MVCC internals (inserted_by/deleted_by transaction IDs, garbage collection, copy-on-write B-trees), lost update prevention (atomic ops, SELECT FOR UPDATE, auto-detection in PostgreSQL/Oracle), write skew characterization (read same objects, write different objects), phantoms and materializing conflicts, serial execution (VoltDB stored procedures, deterministic ops, state machine replication), 2PL (shared/exclusive locks, predicate locks, deadlock detection), SSI (optimistic, premise violation detection at commit time).',
        },
        readTime: '26 min read',
    },
    {
        slug: 'ddia-ch9-distributed-trouble',
        title: 'The Trouble with Distributed Systems: Everything That Can Go Wrong',
        tag: 'DDIA · Ch.9',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'When software runs across multiple computers connected by a network, failure modes become strange and subtle — a machine might be half-alive, clocks might lie, messages might arrive out of order or not at all. This article explores why distributed systems are so much harder to reason about than single-machine programs.',
            Reviewer: 'Ch.9 of DDIA 2nd ed. catalogs the sources of unreliability: network faults (five failure modes all look like a timeout), unreliable clocks (drift, leap seconds, virtualized VMs, process pauses), impossibility of distinguishing network failures from node crashes, the majority-vote principle, fencing tokens for zombie prevention, and system models (synchronous/partial/async; crash-stop/crash-recovery/Byzantine).',
            Engineer: 'Network failure taxonomy (packet loss/delay/reorder/corruption; NIC pauses; full/partial partitions), timeout semantics vs. node death, adaptive timeout selection (EWMA), time-of-day vs. monotonic clocks, NTP uncertainty, Google TrueTime [earliest, latest] confidence intervals, Spanner commit-wait, process pause causes (GC, hypervisor, paging, SIGSTOP), lease/lock zombie problem, fencing tokens (ZooKeeper zxid, Kafka epoch numbers), STONITH limitations, Byzantine fault model, system models (synchronous/partial/async × crash-stop/crash-recovery/Byzantine), quorum-based truth.',
        },
        readTime: '22 min read',
    },
    {
        slug: 'ddia-ch10-consistency-consensus',
        title: 'Consistency and Consensus: The Strongest Guarantees in Distributed Systems',
        tag: 'DDIA · Ch.10',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'When multiple computers all store copies of the same data, how do you ensure they all agree? What happens when the network breaks? This chapter covers the strongest possible guarantees a distributed system can make — and the real costs of making them. Some are provably impossible without sacrificing either speed or availability.',
            Reviewer: 'Ch.10 of DDIA 2nd ed. covers linearizability (recency guarantee), its use cases (locks, uniqueness constraints, cross-channel ordering), CAP theorem, the performance cost of linearizability (Attiya-Welch bound), logical and hybrid logical clocks (Lamport, HLC, vector clocks), linearizable ID generators, and consensus in its forms: single-value consensus, total order broadcast, and atomic commitment.',
            Engineer: 'Linearizability: register model, recency guarantee, CAS atomicity; linearizability vs. serializability distinction; CAP theorem (CP vs AP, PACELC); cost of linearizability (Attiya-Welch: response time ≥ delay uncertainty); implementing linearizable storage (single-leader/consensus yes; multi-leader/leaderless no); ID generators (UUIDs, Snowflake/ULID, timestamp oracle); Lamport clocks, hybrid logical clocks (CockroachDB), vector clocks; linearizable ID generators (TiDB timestamp oracle, Spanner TrueTime commit-wait); consensus forms equivalence (single-value CAS ↔ total order broadcast ↔ atomic commit); consensus properties; FLP impossibility; Raft/Paxos/Zab.',
        },
        readTime: '28 min read',
    },
    {
        slug: 'ddia-ch11-batch-processing',
        title: 'Batch Processing: Taming Large Datasets with Bounded Jobs',
        tag: 'DDIA · Ch.11',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'Some computations are too large to do in real time — processing an entire website\'s logs to build a search index, or training an ML model on months of data. These are batch jobs: they take a large bounded input, run for hours, and produce a derived output. This article covers how batch processing evolved from Unix pipelines to MapReduce to modern dataflow engines like Spark.',
            Reviewer: 'Ch.11 of DDIA 2nd ed.: the batch processing lineage from Unix tools through MapReduce to Spark/Flink. Key topics: HDFS vs. object stores (S3/GCS), YARN resource management, workflow DAGs (Airflow/Dagster), MapReduce vs. dataflow engines (sort, intermediate data, pipelining), join strategies (sort-merge, broadcast hash, partitioned hash), and batch output types (search indexes, key-value stores, ML models).',
            Engineer: 'Batch job properties (immutable input → derived output, fault tolerance via retry), HDFS architecture (128 MB blocks, NameNode, DataNodes), object stores (S3/GCS — immutable objects, separated compute), YARN (NodeManager/ResourceManager, DRF scheduling), workflow DAGs (Airflow/Dagster/Prefect), MapReduce (map → shuffle/sort → reduce), dataflow engines (Spark/Flink — whole-workflow job, avoid unnecessary sorts, in-memory intermediates, pipelined execution), join strategies (sort-merge, broadcast hash O(n), partitioned hash), output types (search indexes, materialized views, ML models).',
        },
        readTime: '24 min read',
    },
    {
        slug: 'ddia-ch12-stream-processing',
        title: 'Stream Processing: Taming Infinite Event Sequences in Real Time',
        tag: 'DDIA · Ch.12',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'A batch job takes a pile of data and processes it overnight. Stream processing handles the continuous flow of events, producing outputs (alerts, aggregates, recommendations) with seconds or milliseconds of latency. This article covers how stream processing works, the tools that power it (Kafka, Flink), and the hard problems around ordering, state, and fault tolerance.',
            Reviewer: 'Ch.12 of DDIA 2nd ed.: message brokers (traditional queues vs. log-based), Kafka architecture (append-only log, partitions, consumer groups, offsets, disk ring buffer), CDC and event sourcing (solving the dual-write problem), and stream processing patterns: windowing (tumbling, sliding, session), joins (stream-table, stream-stream), exactly-once semantics, and output sinks.',
            Engineer: 'Messaging semantics, traditional brokers (RabbitMQ — delete on ack, load balancing, fan-out, dead letter queues), log-based brokers (Kafka/Kinesis — append-only log, partition offsets, consumer groups, disk ring buffer, S3 tiering), CDC (replication log as event stream, Debezium), event sourcing, stream processing patterns (event time vs. processing time, watermarks, tumbling/sliding/session windows, stream-table join, stream-stream join), fault tolerance (at-least-once, exactly-once via idempotent writes + Flink checkpointing).',
        },
        readTime: '26 min read',
    },
    {
        slug: 'ddia-ch13-streaming-philosophy',
        title: 'A Philosophy of Streaming Systems: Putting the Pieces Together',
        tag: 'DDIA · Ch.13',
        tagColor: '#a855f7',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'The final chapter of DDIA steps back and asks: how do you design a modern data system from all these pieces? Rather than finding one database that does everything, the answer is to compose specialized tools and connect them using event logs. This article covers the architectural philosophy behind modern data-intensive applications.',
            Reviewer: 'Ch.13 of DDIA 2nd ed.: data integration challenges (no single tool, dual-write problems), derived vs. distributed transactions, limits of total ordering, lambda vs. kappa architectures (and why kappa won), unbundling databases (federated reads via Trino, unified writes via CDC), loose coupling via event logs, and designing applications as dataflow graphs with immutable state.',
            Engineer: 'Data integration challenge taxonomy, CDC vs. dual writes (race condition), derived vs. distributed transactions (XA protocol problems: in-doubt transactions, coordinator SPOF), limits of total ordering in microservices/geo-distributed/sharded systems, ordering events for causality, lambda architecture (batch+speed+serving layers, code divergence problem) vs. kappa (stream-only, replay for reprocessing), unbundling databases (federated reads: Trino/Presto/FDW; unified writes: CDC+Kafka), loose coupling benefits, application as dataflow graph (immutable events, derived state, separation of state and code).',
        },
        readTime: '22 min read',
    },
    {
        slug: 'edge-rag-pipeline',
        title: 'Building a Zero-Latency RAG Pipeline on the Edge',
        tag: 'Architecture',
        tagColor: 'var(--accent-blue)',
        category: 'AI Engineering' as Category,
        featured: true,
        summary: {
            Layman: 'Learn how to build a system that lets anyone ask questions to a massive pile of government documents and get back instant, clear answers.',
            Reviewer: 'A comprehensive guide to architecting a production Retrieval-Augmented Generation pipeline using Cloudflare Vectorize and Workers AI for public-sector knowledge access.',
            Engineer: 'Deep dive into embedding pipeline design: NDJSON vector ingestion, cosine-similarity k-NN search at the edge, and SSE-streamed Llama-3 inference via Pages Functions.',
        },
        readTime: '12 min read',
    },
    {
        slug: 'wasm-edge-inference',
        title: 'Private AI in the Classroom: WebAssembly Inference on the Edge',
        tag: 'Privacy & Education',
        tagColor: 'var(--accent-red)',
        category: 'AI Engineering' as Category,
        featured: false,
        summary: {
            Layman: 'Discover how students can use powerful AI tutors that run right in their browser—and their data is never sent anywhere.',
            Reviewer: 'Exploring the architecture of privacy-preserving educational AI, using WASM-compiled GGUF models for zero-network-payload inference.',
            Engineer: 'SIMD-accelerated 4-bit quantization via `llama.cpp` compiled to WASM; memory-mapped model caching via IndexedDB for sub-100ms cold-start.',
        },
        readTime: '9 min read',
    },
    {
        slug: 'serverless-etl-cost-model',
        title: 'Why Serverless Beats Your Cloud ETL Pipeline by 81%',
        tag: 'Enterprise AI',
        tagColor: 'var(--accent-purple)',
        category: 'Data & Systems' as Category,
        featured: false,
        summary: {
            Layman: 'Find out how companies are slashing their AI costs by 80% by moving from big expensive servers to a smarter, on-demand model.',
            Reviewer: 'An analysis of the total cost of ownership comparison between reserved-instance cloud ETL workloads and a deterministic serverless edge model.',
            Engineer: 'Formal cost modeling via O(1) per-request serverless pricing vs. O(n) reserved-instance baseline: breakeven analysis, cold-start mitigation strategies, and fan-out concurrency benchmarks.',
        },
        readTime: '10 min read',
    },
];

// ─── Category Chip ────────────────────────────────────────────────────────────

function CategoryChip({
    label,
    color,
    count,
    active,
    onClick,
}: {
    label: Category;
    color: string;
    count: number;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.5rem 1.1rem',
                borderRadius: '99px',
                border: active ? `1px solid ${color}` : '1px solid var(--glass-border)',
                background: active ? `${color}18` : 'var(--glass-bg)',
                color: active ? color : 'var(--text-secondary)',
                fontSize: '0.85rem',
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 200ms ease',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                letterSpacing: active ? '0.01em' : '0',
            }}
            onMouseEnter={e => {
                if (!active) {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = `${color}66`;
                    (e.currentTarget as HTMLButtonElement).style.color = color;
                }
            }}
            onMouseLeave={e => {
                if (!active) {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--glass-border)';
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                }
            }}
        >
            {label}
            <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '1.4rem',
                height: '1.4rem',
                borderRadius: '99px',
                background: active ? `${color}30` : 'rgba(255,255,255,0.06)',
                color: active ? color : 'var(--text-muted)',
                fontSize: '0.72rem',
                fontWeight: 700,
            }}>
                {count}
            </span>
        </button>
    );
}

// ─── Article Card ─────────────────────────────────────────────────────────────

function ArticleCard({ article, audience }: { article: typeof ARTICLES[number]; audience: 'Layman' | 'Reviewer' | 'Engineer' }) {
    return (
        <Link href={`/knowledge/${article.slug}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
            <div
                className="glass-panel"
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem', cursor: 'pointer', transition: 'all 0.2s ease', height: '100%' }}
                onMouseEnter={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = `${article.tagColor}44`;
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--glass-border)';
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span style={{
                        display: 'inline-block', padding: '0.3rem 0.8rem',
                        borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700,
                        textTransform: 'uppercase', letterSpacing: '0.06em',
                        background: `${article.tagColor}22`, color: article.tagColor,
                        border: `1px solid ${article.tagColor}44`
                    }}>
                        {article.tag}
                    </span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{article.readTime}</span>
                </div>
                <h2 style={{ fontSize: '1.45rem', fontFamily: 'var(--font-display)', lineHeight: 1.3 }}>{article.title}</h2>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, flex: 1 }}>{article.summary[audience]}</p>
                <div>
                    <span style={{
                        color: article.tagColor, fontWeight: 600, fontSize: '0.9rem',
                        borderBottom: `1px solid ${article.tagColor}44`, paddingBottom: '2px'
                    }}>
                        Read full article →
                    </span>
                </div>
            </div>
        </Link>
    );
}

// ─── Featured Card ────────────────────────────────────────────────────────────

function FeaturedCard({ article, audience }: { article: typeof ARTICLES[number]; audience: 'Layman' | 'Reviewer' | 'Engineer' }) {
    return (
        <Link href={`/knowledge/${article.slug}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit', marginBottom: '3rem' }}>
            <div
                className="glass-panel"
                style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr',
                    gap: '1.5rem',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    borderColor: `${article.tagColor}33`,
                    background: `linear-gradient(135deg, ${article.tagColor}08 0%, var(--glass-bg) 60%)`,
                    position: 'relative',
                    overflow: 'hidden',
                }}
                onMouseEnter={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = `${article.tagColor}66`;
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={e => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = `${article.tagColor}33`;
                    (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
                }}
            >
                {/* Decorative glow */}
                <div style={{
                    position: 'absolute', top: '-40px', right: '-40px',
                    width: '180px', height: '180px', borderRadius: '50%',
                    background: `radial-gradient(circle, ${article.tagColor}18 0%, transparent 70%)`,
                    pointerEvents: 'none',
                }} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <span style={{
                            display: 'inline-block', padding: '0.25rem 0.7rem',
                            borderRadius: '99px', fontSize: '0.7rem', fontWeight: 700,
                            textTransform: 'uppercase', letterSpacing: '0.08em',
                            background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}>
                            ★ Featured
                        </span>
                        <span style={{
                            display: 'inline-block', padding: '0.25rem 0.7rem',
                            borderRadius: '99px', fontSize: '0.7rem', fontWeight: 700,
                            textTransform: 'uppercase', letterSpacing: '0.06em',
                            background: `${article.tagColor}22`, color: article.tagColor,
                            border: `1px solid ${article.tagColor}44`
                        }}>
                            {article.tag}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{article.readTime}</span>
                    </div>
                    <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-display)', lineHeight: 1.25 }}>{article.title}</h2>
                    <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, maxWidth: '680px', fontSize: '1.05rem' }}>{article.summary[audience]}</p>
                    <div>
                        <span style={{
                            color: article.tagColor, fontWeight: 600, fontSize: '0.95rem',
                            borderBottom: `1px solid ${article.tagColor}44`, paddingBottom: '2px'
                        }}>
                            Read full article →
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function KnowledgePage() {
    const { audience } = useAudience();
    const [activeCategory, setActiveCategory] = useState<Category>('All');

    const featuredArticle = ARTICLES.find(a => a.featured);
    const filteredArticles = ARTICLES.filter(a => {
        const matchesCategory = activeCategory === 'All' || a.category === activeCategory;
        const isNotFeatured = activeCategory !== 'All' || !a.featured;
        return matchesCategory && isNotFeatured;
    });

    // Count per category
    const countFor = (cat: Category) =>
        cat === 'All' ? ARTICLES.length : ARTICLES.filter(a => a.category === cat).length;

    return (
        <div>
            {/* ── Hero ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingBottom: '3rem' }}>
                <div className="container">
                    <span style={{ color: 'var(--accent-purple)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.85rem' }}>
                        Research & Insights
                    </span>
                    <h1 className="hero-headline" style={{ fontSize: '3.5rem', marginBottom: '1rem', marginTop: '0.5rem' }}>Knowledge Hub</h1>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '700px', fontSize: '1.05rem', marginBottom: '2.5rem' }}>
                        Technical writing, architectural deep dives, and open research on AI, machine learning, data systems, and beyond.
                    </p>

                    {/* Category chips */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                        {CATEGORIES.map(cat => (
                            <CategoryChip
                                key={cat.label}
                                label={cat.label}
                                color={cat.color}
                                count={countFor(cat.label)}
                                active={activeCategory === cat.label}
                                onClick={() => setActiveCategory(cat.label)}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Articles ── */}
            <section className="section" style={{ paddingTop: '3.5rem' }}>
                <div className="container">

                    {/* Active category description */}
                    {activeCategory !== 'All' && (
                        <div style={{ marginBottom: '2rem' }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                {CATEGORIES.find(c => c.label === activeCategory)?.description}
                                {' '}·{' '}
                                <span style={{ color: 'var(--text-secondary)' }}>
                                    {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''}
                                </span>
                            </p>
                        </div>
                    )}

                    {/* Featured article (only shown in "All" view) */}
                    {activeCategory === 'All' && featuredArticle && (
                        <FeaturedCard article={featuredArticle} audience={audience} />
                    )}

                    {/* Article grid */}
                    {filteredArticles.length > 0 ? (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
                            gap: '1.5rem',
                            alignItems: 'start',
                        }}>
                            {filteredArticles.map(article => (
                                <ArticleCard key={article.slug} article={article} audience={audience} />
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '5rem 0' }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '0.5rem' }}>No articles yet in this category.</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Check back soon — more writing is on the way.</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
