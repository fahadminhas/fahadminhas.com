'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh2NonfunctionalRequirements() {
    const { audience } = useAudience();
    const accentColor = '#a855f7'; // purple for Data & Systems

    const nfrTypes = [
        {
            name: 'Performance',
            icon: '⚡',
            layman: 'How fast is it? How much work can it handle at once?',
            engineer: 'Response time percentiles (p50/p95/p99), throughput (requests/sec or records/sec), latency decomposition.',
        },
        {
            name: 'Reliability',
            icon: '🛡️',
            layman: 'Does it keep working when things go wrong — hardware failures, software bugs, human mistakes?',
            engineer: 'Fault tolerance via redundancy; fault injection / chaos engineering; SLO compliance under failure scenarios.',
        },
        {
            name: 'Scalability',
            icon: '📈',
            layman: 'Can we handle 10× more users without rebuilding the whole system?',
            engineer: 'Define a load parameter (RPS, active users, fan-out ratio); model how p99 latency and cost scale as load grows.',
        },
        {
            name: 'Maintainability',
            icon: '🔧',
            layman: 'Can the team fix bugs, add features, and hand off knowledge without heroics?',
            engineer: 'Operability (dashboards, runbooks), simplicity (no accidental complexity), evolvability (schema changes, API versioning).',
        },
    ];

    const timelineComparison = [
        { aspect: 'Approach', pullOnRead: 'Run SQL JOIN across users, posts, and follows at read time', fanOutOnWrite: 'Pre-write each new post into every follower\'s materialized timeline cache' },
        { aspect: 'Read cost', pullOnRead: 'Very high — must query 2M+ follower records per home page load', fanOutOnWrite: 'Very low — single cache read per home page load' },
        { aspect: 'Write cost', pullOnRead: 'Low — just write the post once to the posts table', fanOutOnWrite: 'High — fan out to potentially millions of followers per post' },
        { aspect: 'Staleness', pullOnRead: 'Always fresh (reads current DB state)', fanOutOnWrite: 'Near-real-time (small propagation delay)' },
        { aspect: 'Celebrity problem', pullOnRead: 'No special case needed', fanOutOnWrite: 'Celebrities with 30M+ followers make write fan-out impractical' },
        { aspect: 'Hybrid solution', pullOnRead: 'Used for celebrities — pull and merge at read time', fanOutOnWrite: 'Used for regular users — pre-computed, merged with celebrity posts at read time' },
    ];

    const latencyComponents = [
        { component: 'Service time', description: 'Actual CPU/IO work done by the server for the request', example: 'Query execution, serialisation, business logic' },
        { component: 'Queueing delays', description: 'Time waiting in a queue because the server is busy', example: 'Head-of-line blocking: one slow request stalls many fast ones behind it' },
        { component: 'Network latency', description: 'Time for bits to travel between client and server', example: 'Round-trip time; exacerbated by retransmissions or long geographic distance' },
    ];

    const percentiles = [
        { label: 'p50 (median)', color: '#22c55e', description: 'Half of requests complete faster than this. A good baseline but hides tail problems.' },
        { label: 'p95', color: '#f59e0b', description: '1 in 20 requests is slower. Often the first signal of queueing or GC pauses.' },
        { label: 'p99', color: '#f97316', description: '1 in 100 requests is slower. Amazon uses p99 for internal service SLAs.' },
        { label: 'p999', color: '#ef4444', description: '1 in 1000 requests is slower. Relevant when a single slow backend call blocks many frontend requests.' },
    ];

    const faultTypes = [
        {
            type: 'Hardware faults',
            color: '#f59e0b',
            details: [
                'Hard disks fail at ~2–5% per year (MTTF ~10–50 years)',
                'SSDs fail at ~0.5–1% per year — more reliable but not immune',
                'In a cluster of 10,000 disks, expect 1–2 failures per day',
                'RAID for disk redundancy; UPS + generator for power; hot-swap components',
                'Hardware failures are largely independent — low correlation between nodes',
            ],
        },
        {
            type: 'Software faults',
            color: accentColor,
            details: [
                'Correlated: the same bug can strike every node simultaneously',
                'Runaway processes consuming CPU, memory, or disk until the node dies',
                'A dependency that slows down or returns wrong responses cascades upstream',
                'Cascading failures: one overloaded service triggers failures in callers',
                'Often dormant for months until triggered by unusual input or edge case',
            ],
        },
        {
            type: 'Human errors',
            color: '#06b6d4',
            details: [
                'Configuration changes are the #1 cause of outages (hardware failures: only 10–25%)',
                'Blameless post-mortems: focus on systemic causes, not individual blame',
                'Property-based testing: generate random inputs to find edge cases automatically',
                'Rollback mechanisms: make it easy and fast to revert a bad deploy or config change',
                'Well-designed interfaces: make the right thing easy, wrong thing hard',
            ],
        },
    ];

    const resiliencePatterns = [
        { name: 'Exponential back-off', description: 'Double the wait time between retries. Prevents clients from hammering an already-overloaded server after a transient failure.' },
        { name: 'Circuit breaker', description: 'After N consecutive failures, stop sending requests to the downstream service for a cool-off period before retrying.' },
        { name: 'Load shedding', description: 'Deliberately reject low-priority work when the system is overloaded. Return 503 instead of slowing down for every caller.' },
        { name: 'Back-pressure', description: 'Signal upstream producers to slow down when a buffer is full. Keeps queues bounded and prevents memory exhaustion.' },
    ];

    const mentalModels = [
        { num: '01', title: 'Nonfunctional requirements are often the deciding factor', body: 'Features determine what a system does; nonfunctional requirements determine whether it works in production. A system that returns correct results in 60 seconds or that crashes under load is still a failed system. Performance, reliability, scalability, and maintainability constraints must be defined up front, not retrofitted.' },
        { num: '02', title: 'Define your load parameter before discussing scalability', body: 'Scalability is meaningless without a specific load metric. "Scale" for Twitter means fan-out per tweet. For a database it might be reads/writes per second or working-set size. For a video platform it might be concurrent stream count. Naming the bottleneck number makes architectural decisions concrete and testable.' },
        { num: '03', title: 'Percentiles, not averages, reveal tail latency', body: 'Average response time hides the suffering of unlucky users. p99 and p999 reveal slow outliers caused by GC pauses, disk seeks, or queueing. For services that make dozens of parallel backend calls, tail latency amplification means even rare p99 slowdowns regularly affect end-user experience.' },
        { num: '04', title: 'Fan-out is the core tension in social feed systems', body: 'Every write-heavy social feature (home timelines, news feeds, activity streams) faces the fan-out dilemma: pre-compute and store per-user views (fast reads, expensive writes) or compute at read time (cheap writes, expensive reads). The right answer depends on read/write ratio, follower distribution, and freshness requirements — and is often a hybrid.' },
        { num: '05', title: 'Queueing delays dominate latency under high load', body: 'At low traffic, response time ≈ service time. As the server approaches saturation, queueing time spikes faster than service time. Head-of-line blocking means one slow request in a queue stalls all faster requests behind it. This is why p99 latency degrades sharply near capacity limits while p50 looks fine.' },
        { num: '06', title: 'Faults are inevitable; failures are not', body: 'A fault is one component deviating from spec. A failure is the whole system failing to meet its SLO. Good system design tolerates faults through redundancy and isolation so they never become failures. Chaos engineering deliberately introduces faults in production to verify that fault-tolerance mechanisms actually work.' },
        { num: '07', title: 'Hardware faults are independent; software faults are correlated', body: 'Two hard drives rarely fail for the same reason at the same moment — RAID and node redundancy work. But a software bug or a bad config change can strike every replica simultaneously. This is why software reliability requires different techniques: staged rollouts, canaries, property-based testing, and blameless post-mortems.' },
        { num: '08', title: 'Maintainability is an organisational property, not just a code property', body: 'Code that is simple and well-documented still becomes a maintenance burden if there are no runbooks, no dashboards, and no safe way to deploy changes. Operability means thinking about who will run the system at 2am; simplicity means resisting accidental complexity that grows from clever shortcuts; evolvability means making future changes cheaper than building from scratch.' },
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

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <span style={{
                            background: accentColor + '22',
                            color: accentColor,
                            padding: '0.3rem 0.8rem',
                            borderRadius: '999px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            letterSpacing: '0.05em',
                            textTransform: 'uppercase',
                        }}>
                            Data &amp; Systems
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>DDIA · Chapter 2</span>
                    </div>

                    <h1 className="hero-headline" style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem', maxWidth: '860px' }}>
                        Defining Nonfunctional Requirements
                    </h1>

                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '720px', lineHeight: 1.7 }}>
                        {audience === 'Layman' && (
                            <>What makes a system truly reliable, fast, and easy to maintain — and how engineers actually measure those properties in the real world.</>
                        )}
                        {audience === 'Reviewer' && (
                            <>A structured look at performance metrics, reliability engineering, and scalability trade-offs — grounded in the Twitter home timeline case study from Designing Data-Intensive Applications Ch. 2.</>
                        )}
                        {audience === 'Engineer' && (
                            <>Deep dive into latency percentiles, tail latency amplification, fan-out architecture, SLO/SLA design, and fault classification — with practical resilience patterns for production systems.</>
                        )}
                    </p>
                </div>
            </section>

            {/* ── What are Nonfunctional Requirements ── */}
            <section className="section">
                <div className="container">
                    <div className="article-content">
                        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Functional vs Nonfunctional Requirements
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Functional requirements describe <em>what</em> a system does: store a user profile, send a notification, process a payment. Nonfunctional requirements describe <em>how well</em> it does it — under load, under failure, over time. A banking app that correctly transfers money but takes 10 seconds or crashes during peak hours fails at its nonfunctional requirements. The four pillars are performance, reliability, scalability, and maintainability.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                Functional requirements define the inputs, outputs, and transformations a system must perform. Nonfunctional requirements constrain <em>how</em> it performs them — the observable quality properties that determine whether a system is production-worthy. DDIA structures these around four axes: performance (speed and throughput), reliability (correctness under adversity), scalability (graceful behaviour under increased load), and maintainability (the cost of evolving and operating the system over time).
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
                            {nfrTypes.map((nfr) => (
                                <div key={nfr.name} className="glass-panel" style={{ padding: '1.5rem' }}>
                                    <div style={{ fontSize: '1.8rem', marginBottom: '0.75rem' }}>{nfr.icon}</div>
                                    <h3 style={{ fontFamily: 'var(--font-display)', color: accentColor, marginBottom: '0.5rem', fontSize: '1rem' }}>
                                        {nfr.name}
                                    </h3>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                                        {audience === 'Engineer' ? nfr.engineer : nfr.layman}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Case Study: Social Network Timeline ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <div className="article-content">
                        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Case Study: Social Network Home Timelines
                        </h2>

                        {audience === 'Layman' && (
                            <>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                    Imagine a social network with 500 million posts published every day — roughly 5,800 per second on average, spiking to 150,000 per second during breaking news. Every user who opens the app expects to see a personalised feed of posts from the accounts they follow, loading almost instantly. How do you build that?
                                </p>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                    The naive approach — look up everyone you follow, then find their recent posts — requires an enormous database query on every page load. At scale, that&apos;s unsustainable. The smarter approach pre-computes each user&apos;s personalised feed in advance and stores it. When you open the app, your feed is already ready. The challenge is keeping those pre-computed feeds up to date as new posts arrive.
                                </p>
                            </>
                        )}
                        {audience === 'Reviewer' && (
                            <>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                    The Twitter-style home timeline problem illustrates the classic read/write trade-off in social systems. The relational schema has three tables: users, posts, and follows. Rendering one home timeline naively requires a SQL JOIN across all three — at 2 million home timeline reads per second, each requiring lookups across hundreds of thousands of followed-user rows, the database cannot keep up.
                                </p>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                    The fan-out-on-write approach materialises each user&apos;s timeline in a cache (like Redis). When a user posts, their tweet is fanned out to every follower&apos;s cached timeline immediately. Reads become trivial — a single cache lookup. The problem is celebrities: a user with 30 million followers would trigger 30 million cache writes per tweet, generating 1 million writes per second site-wide. The hybrid approach uses pull-at-read for celebrity accounts merged with pre-computed results for regular accounts.
                                </p>
                            </>
                        )}
                        {audience === 'Engineer' && (
                            <>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
                                    Load parameters: 500M posts/day (5,800/sec avg, 150k/sec peak), 2M home timeline reads/sec, average fan-out of 75 followers/user. The relational pull model requires 2M reads × 75 follows = 150M post lookups/sec — infeasible with a traditional RDBMS at those rates. The fan-out-on-write model shifts load to writes: 5,800 posts/sec × 75 avg followers = 435k timeline-cache writes/sec — tractable. But the follower distribution is heavy-tailed: celebrities with 30M+ followers make this approach break down. The hybrid materialises timelines for regular users and injects celebrity posts via a merge operation at read time.
                                </p>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                                    The materialized view pattern generalises beyond timelines: any read-heavy derived view over write-heavy base data can be pre-computed and maintained incrementally. The cost is write amplification and cache coherence complexity; the benefit is bounded O(1) read latency regardless of follower count or query complexity.
                                </p>
                            </>
                        )}

                        {/* Fan-out comparison table */}
                        <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '2rem', overflowX: 'auto' }}>
                            <h3 style={{ fontFamily: 'var(--font-display)', color: accentColor, marginBottom: '1rem', fontSize: '1rem' }}>
                                Pull on Read vs Fan-out on Write
                            </h3>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: `2px solid ${accentColor}44` }}>
                                        <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 600 }}>Aspect</th>
                                        <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>Pull on Read (Naive)</th>
                                        <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>Fan-out on Write</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {timelineComparison.map((row, i) => (
                                        <tr key={row.aspect} style={{ background: i % 2 === 0 ? 'transparent' : 'var(--bg-secondary)' }}>
                                            <td style={{ padding: '0.6rem 0.75rem', color: accentColor, fontWeight: 600, whiteSpace: 'nowrap' }}>{row.aspect}</td>
                                            <td style={{ padding: '0.6rem 0.75rem', color: 'var(--text-secondary)' }}>{row.pullOnRead}</td>
                                            <td style={{ padding: '0.6rem 0.75rem', color: 'var(--text-secondary)' }}>{row.fanOutOnWrite}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Performance Metrics ── */}
            <section className="section">
                <div className="container">
                    <div className="article-content">
                        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Performance: Latency &amp; Throughput
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                                Performance has two sides: <strong>response time</strong> (how long it takes to get a single answer) and <strong>throughput</strong> (how many answers you can give per second). A fast database that can only handle 10 requests per second is still a bottleneck. A high-throughput system that takes 5 seconds per request will frustrate users. You need both. And critically, you need to measure the <em>slow</em> requests, not just the average — because the average hides the 1-in-100 users having a terrible experience.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                                Response time and throughput are complementary performance axes. For batch processing, throughput (records/sec) is primary. For online services, response time percentiles matter: p50 captures the typical user; p95/p99 reveal queueing effects and GC pressure; p999 exposes tail latency amplification. Never average percentiles across time windows or machines — always aggregate raw histograms (HdrHistogram, t-digest) before computing percentiles.
                            </p>
                        )}

                        {/* Latency decomposition */}
                        <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Latency = Service Time + Queueing Delays + Network Latency
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            {latencyComponents.map((comp) => (
                                <div key={comp.component} className="glass-panel" style={{ padding: '1.25rem' }}>
                                    <h4 style={{ fontFamily: 'var(--font-display)', color: accentColor, marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                                        {comp.component}
                                    </h4>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: '0 0 0.5rem' }}>
                                        {comp.description}
                                    </p>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', lineHeight: 1.5, margin: 0 }}>
                                        <em>{comp.example}</em>
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Percentiles */}
                        <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Understanding Percentiles
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            {percentiles.map((p) => (
                                <div key={p.label} className="glass-panel" style={{ padding: '1.25rem', borderLeft: `4px solid ${p.color}` }}>
                                    <div style={{ fontFamily: 'var(--font-display)', color: p.color, fontWeight: 700, fontSize: '1rem', marginBottom: '0.4rem' }}>
                                        {p.label}
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>
                                        {p.description}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Tail latency amplification callout */}
                        {audience !== 'Layman' && (
                            <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: `4px solid ${accentColor}`, marginBottom: '2rem' }}>
                                <h4 style={{ fontFamily: 'var(--font-display)', color: accentColor, marginBottom: '0.5rem' }}>
                                    Tail Latency Amplification
                                </h4>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                                    When a user request fans out to N parallel backend calls, end-to-end latency is the <em>maximum</em> of all N responses. If each backend has p99 latency of 1 second (1% of calls slow), a request making 100 parallel calls will experience at least one slow backend call 63% of the time (1 − 0.99^100 ≈ 0.63). This is why Amazon tracks p999 for internal services — not because 0.1% of calls seem rare, but because they frequently become the critical path.
                                </p>
                            </div>
                        )}

                        {/* SLOs and SLAs */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="glass-panel" style={{ padding: '1.25rem' }}>
                                <h4 style={{ fontFamily: 'var(--font-display)', color: accentColor, marginBottom: '0.5rem', fontSize: '0.95rem' }}>SLO — Service Level Objective</h4>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>
                                    An internal target: &quot;p99 response time &lt; 200ms, measured over a 1-minute rolling window.&quot; SLOs drive engineering priorities and on-call alerts. They are expressed in percentiles, not averages.
                                </p>
                            </div>
                            <div className="glass-panel" style={{ padding: '1.25rem' }}>
                                <h4 style={{ fontFamily: 'var(--font-display)', color: accentColor, marginBottom: '0.5rem', fontSize: '0.95rem' }}>SLA — Service Level Agreement</h4>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>
                                    An external contract: &quot;if p99 &lt; 200ms is not met for more than 0.01% of requests in a month, the customer receives a credit.&quot; SLAs formalise SLOs with financial consequences.
                                </p>
                            </div>
                        </div>

                        {/* Metastable failures — Engineer only */}
                        {audience === 'Engineer' && (
                            <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: `4px solid #ef4444`, marginTop: '1.5rem' }}>
                                <h4 style={{ fontFamily: 'var(--font-display)', color: '#ef4444', marginBottom: '0.5rem' }}>
                                    Metastable Failures &amp; Retry Storms
                                </h4>
                                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                                    A server near capacity takes longer to process each request. Clients with fixed timeouts start timing out and retrying — increasing load further. The system enters a metastable failure state: load exceeds capacity because retries create more load than the original traffic. Recovery requires external intervention (drop traffic, add capacity) or automatic load shedding. Exponential back-off with jitter and circuit breakers break the retry amplification cycle.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* ── Resilience Patterns ── */}
            {audience !== 'Layman' && (
                <section className="section" style={{ background: 'var(--bg-secondary)' }}>
                    <div className="container">
                        <div className="article-content">
                            <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                                Resilience Patterns
                            </h2>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '2rem' }}>
                                Four complementary patterns that prevent individual faults from cascading into system-wide failures:
                            </p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                                {resiliencePatterns.map((p) => (
                                    <div key={p.name} className="glass-panel" style={{ padding: '1.25rem' }}>
                                        <h3 style={{ fontFamily: 'var(--font-display)', color: accentColor, marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                                            {p.name}
                                        </h3>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>
                                            {p.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ── Reliability ── */}
            <section className="section" style={{ background: audience !== 'Layman' ? 'transparent' : 'var(--bg-secondary)' }}>
                <div className="container">
                    <div className="article-content">
                        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '1rem' }}>
                            Reliability: Faults, Failures &amp; Fault Tolerance
                        </h2>

                        {audience === 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                There&apos;s an important distinction between a <em>fault</em> and a <em>failure</em>. A fault is when one part of a system misbehaves — a hard drive starts returning errors, a server runs out of memory, an engineer pushes a bad config. A failure is when the whole system stops working as expected. Good system design tolerates faults so they never become failures. The classic technique is redundancy: two disks instead of one, three servers instead of one, so losing any single component doesn&apos;t bring down the service.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1.5rem' }}>
                                A <em>fault</em> is one component deviating from its specification. A <em>failure</em> is the whole system failing to meet its SLO as observed by users. Fault-tolerant systems build redundancy so faults remain localised. A single point of failure (SPOF) is any component whose failure causes a system failure — eliminating SPOFs is the first step in reliability engineering. Chaos engineering (Netflix&apos;s Chaos Monkey) deliberately injects faults in production to verify that fault-tolerance mechanisms actually work before a real incident does.
                            </p>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                            {faultTypes.map((ft) => (
                                <div key={ft.type} className="glass-panel" style={{ padding: '1.5rem', borderTop: `3px solid ${ft.color}` }}>
                                    <h3 style={{ fontFamily: 'var(--font-display)', color: ft.color, marginBottom: '1rem', fontSize: '1rem' }}>
                                        {ft.type}
                                    </h3>
                                    <ul style={{ margin: 0, padding: '0 0 0 1.2rem' }}>
                                        {ft.details.map((d, i) => (
                                            <li key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.7, marginBottom: '0.3rem' }}>
                                                {d}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Mental Models ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <div className="article-content">
                        <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                            Mental Models
                        </h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                            Eight durable intuitions from this chapter
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {mentalModels.map((mm) => (
                                <div key={mm.num} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                                    <div style={{
                                        fontFamily: 'var(--font-display)',
                                        color: accentColor,
                                        fontSize: '1.5rem',
                                        fontWeight: 800,
                                        minWidth: '2.5rem',
                                        lineHeight: 1,
                                        opacity: 0.7,
                                    }}>
                                        {mm.num}
                                    </div>
                                    <div>
                                        <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)', marginBottom: '0.4rem', fontSize: '1rem' }}>
                                            {mm.title}
                                        </h3>
                                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, fontSize: '0.92rem' }}>
                                            {mm.body}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Footer nav ── */}
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingTop: '2rem', paddingBottom: '3rem' }}>
                <div className="container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                        <Link
                            href="/knowledge/ddia-ch1-data-systems-tradeoffs"
                            style={{ color: accentColor, textDecoration: 'none', fontSize: '0.95rem', fontFamily: 'var(--font-display)' }}
                        >
                            ← Ch.1: Data Systems &amp; Trade-offs
                        </Link>
                        <Link
                            href="/knowledge"
                            style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}
                        >
                            Knowledge Hub →
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
