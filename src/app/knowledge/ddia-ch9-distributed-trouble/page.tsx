'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function DDIACh9DistributedTrouble() {
    const { audience } = useAudience();
    const accentColor = '#a855f7';

    const networkFailureModes = [
        {
            mode: 'Request Lost',
            description: 'Your request never reached the destination. Packet dropped by a switch, router, or NIC. The receiver never knew you asked.',
            symptom: 'Timeout on the sender; no response',
            canDistinguish: false,
        },
        {
            mode: 'Request Queued',
            description: 'Request arrived at the network queue or remote node but hasn\'t been processed yet — the receiver is busy or backlogged.',
            symptom: 'Timeout on the sender; response eventually comes or times out',
            canDistinguish: false,
        },
        {
            mode: 'Node Crashed',
            description: 'The remote node went down — hardware failure, OOM kill, power cut, OS crash. It never received or processed the request.',
            symptom: 'Timeout on the sender; no response',
            canDistinguish: false,
        },
        {
            mode: 'Response Lost',
            description: 'The remote node processed the request successfully and sent a response, but the response packet was dropped on the way back.',
            symptom: 'Timeout on the sender — request may or may not have been applied',
            canDistinguish: false,
        },
        {
            mode: 'Response Delayed',
            description: 'The response was sent but is queued somewhere in the network. It may still arrive — possibly after your timeout fired and you\'ve already retried.',
            symptom: 'Timeout, then later surprise: duplicate response arrives after retry',
            canDistinguish: false,
        },
    ];

    const clockProblems = [
        {
            title: 'Time-of-Day Clock Drift',
            description: 'Quartz oscillators drift by tens of milliseconds per day. NTP sync can jump the clock forward or backward, violating monotonicity.',
            consequence: 'Timestamps from two machines cannot be compared reliably. LWW (Last Write Wins) conflict resolution based on wall-clock timestamps will silently drop writes.',
            example: 'Client B\'s write (causally later) has an earlier timestamp than Client A\'s write due to 3ms clock skew → B\'s write incorrectly wins under LWW.',
        },
        {
            title: 'Leap Seconds',
            description: 'Occasionally a minute has 59 or 61 seconds to keep atomic and astronomical time aligned. NTP servers may lie during this period.',
            consequence: 'Systems that don\'t handle leap seconds correctly have crashed at scale (Linux, Java, AWS, Cloudflare had incidents). Leap seconds will be abolished from 2035 onwards.',
            example: 'Systems that assumed a day always has 86,400 seconds: Linux kernel 2012 leap second incident caused CPU spikes due to timer loop bugs.',
        },
        {
            title: 'Virtual Machine Clock Virtualization',
            description: 'VMs pause and resume (live migration, hypervisor scheduling). During the pause, the hardware clock is managed by the hypervisor for other VMs.',
            consequence: 'From the VM\'s perspective, the clock suddenly jumps forward. A process checking the clock before and after the pause may observe non-monotonic time.',
            example: 'A VM paused for 15 seconds resumes with a lease check that was valid 15 seconds ago — it may proceed thinking the lease is still valid.',
        },
        {
            title: 'Clock Confidence Intervals',
            description: 'clock_gettime() returns a single value, but the actual time is only known within a confidence interval (NTP uncertainty + quartz drift).',
            consequence: 'Systems that compare timestamps without accounting for uncertainty may order events incorrectly. Google\'s TrueTime API returns [earliest, latest] to expose the interval.',
            example: 'Google Spanner: if two transaction confidence intervals don\'t overlap, the order is certain. If they overlap, Spanner waits for the interval to pass before committing.',
        },
        {
            title: 'Process Pauses Mimicking Clock Issues',
            description: 'Garbage collection, OS context switches, disk I/O, memory paging, hypervisor preemption — all can pause a thread for seconds or minutes unpredictably.',
            consequence: 'A node that was healthy 15 seconds ago may have been silently paused during that time, making any time-based reasoning (lease validity, heartbeats) unreliable.',
            example: '"Stop-the-world" GC pauses used to last several minutes. Modern GC is much better, but ms-scale pauses still occur even with concurrent collectors.',
        },
    ];

    const systemModels = [
        {
            model: 'Synchronous System',
            networkDelay: 'Bounded — maximum known delay',
            processPauses: 'Bounded — maximum known pause duration',
            clockError: 'Bounded — maximum known drift',
            realWorld: '❌ Not realistic for shared networks (internet, Ethernet, cloud)',
            algorithmDesign: 'Simplest to design algorithms for — can use timeouts with certainty',
        },
        {
            model: 'Partially Synchronous System',
            networkDelay: 'Usually bounded, occasionally unbounded',
            processPauses: 'Usually bounded, occasionally unbounded',
            clockError: 'Usually bounded, occasionally unbounded',
            realWorld: '✓ Realistic model for most distributed systems',
            algorithmDesign: 'Most practical algorithms target this — timeouts work most of the time',
        },
        {
            model: 'Asynchronous System',
            networkDelay: 'Unbounded — no timing assumptions',
            processPauses: 'Unbounded',
            clockError: 'Unbounded',
            realWorld: '⚠ Overly conservative — few systems are truly asynchronous',
            algorithmDesign: 'Hardest to design for; FLP result proves consensus is impossible in this model without randomization',
        },
    ];

    const faultModels = [
        {
            model: 'Crash-stop (fail-stop)',
            description: 'A node either works correctly or crashes and never responds again. Dead nodes stay dead. Detection is possible (node goes silent).',
            realistic: '⚠ Somewhat realistic — but dead nodes can revive',
            usedIn: 'Simplest model for algorithm analysis',
        },
        {
            model: 'Crash-recovery',
            description: 'Nodes can crash and restart. They may forget in-memory state (must be recovered from disk). Node is offline while crashed, then resumes.',
            realistic: '✓ Most realistic model for real distributed systems',
            usedIn: 'Most consensus algorithms (Raft, Paxos) target this model',
        },
        {
            model: 'Byzantine (arbitrary)',
            description: 'Nodes can behave arbitrarily — including sending deliberately incorrect, contradictory, or malicious messages. The "Byzantine Generals Problem."',
            realistic: '⚠ Rare in internal systems; important in public blockchains and adversarial environments',
            usedIn: 'Blockchain consensus, aircraft flight computers, Byzantine Fault Tolerant (BFT) algorithms',
        },
    ];

    const mentalModels = [
        {
            title: 'A Timeout is Not a Death Certificate',
            body: 'When a remote node doesn\'t respond within your timeout, you cannot distinguish: node crashed, request lost, response lost, response delayed, network partitioned. The node may be alive and may have already executed your request. Timeouts are detection heuristics, not ground truth.',
        },
        {
            title: 'The Network Has No Shared Clock',
            body: 'Two messages sent from different machines with timestamps cannot be reliably ordered. Even with NTP, clock skew of tens of milliseconds is normal. Last-write-wins conflict resolution based on wall-clock timestamps silently loses writes.',
        },
        {
            title: 'Process Pauses Are Silent',
            body: 'A thread that was running yesterday may have been paused for 15 seconds due to GC, hypervisor migration, or OS scheduling. The thread has no idea it was paused. Every assumption it made before the pause — lease validity, lock ownership, connection liveness — may be invalid.',
        },
        {
            title: 'The Majority Rules — Even Against the Quorum Member',
            body: 'A node cannot trust its own judgment about whether it is the leader, whether it is alive, or whether its lease is valid. Distributed algorithms rely on quorums — if a majority votes you dead, you must step down, even if you disagree. "The semi-disconnected node is dragged to the graveyard, kicking and screaming."',
        },
        {
            title: 'Fencing Tokens Over Leases',
            body: 'Distributed locks and leases are prone to the zombie problem: a formerly-valid leaseholder resumes after a pause, believing its lease is still valid. Fencing tokens (monotonically increasing numbers granted with each lock) allow downstream services to reject stale operations — even from legitimate but paused nodes.',
        },
        {
            title: 'Truth is a Social Construct in Distributed Systems',
            body: 'What is "true" in a distributed system is determined by majority vote. A node cannot independently determine facts about the world — it can only observe messages. Reliable behavior requires assuming the underlying infrastructure can fail in surprising ways and designing algorithms that remain correct despite those failures.',
        },
    ];

    return (
        <main>
            <section className="section" style={{ paddingTop: '3rem' }}>
                <div className="container">
                    {/* Hero */}
                    <div style={{ marginBottom: '3rem' }}>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                            <span style={{
                                background: `${accentColor}22`,
                                color: accentColor,
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.8rem',
                                fontFamily: 'var(--font-display)',
                                fontWeight: 600,
                                letterSpacing: '0.05em',
                            }}>DDIA · Ch.9</span>
                            <span style={{
                                background: 'var(--glass-bg)',
                                color: 'var(--text-muted)',
                                padding: '0.25rem 0.75rem',
                                borderRadius: '999px',
                                fontSize: '0.8rem',
                            }}>22 min read</span>
                        </div>

                        <h1 className="hero-headline" style={{ marginBottom: '1.5rem' }}>
                            The Trouble with Distributed Systems: Everything That Can Go Wrong
                        </h1>

                        {audience === 'Layman' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                When software runs on a single computer, most things either work or obviously fail. When software runs across multiple computers connected by a network, the failure modes become strange and subtle — a machine might be half-alive, clocks might lie, messages might arrive out of order or not at all. This article explores why distributed systems are so much harder to reason about than programs running on one machine, and what techniques exist to cope.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Ch.9 of DDIA 2nd ed. catalogs the sources of unreliability in distributed systems: network faults (packets delayed, lost, reordered), unreliable clocks (drift, leap seconds, virtualized VMs, process pauses), the impossibility of distinguishing network failures from node crashes, the majority-vote principle, fencing tokens for zombie prevention, and system models (synchronous/partially synchronous/asynchronous; crash-stop/crash-recovery/Byzantine).
                            </p>
                        )}
                        {audience === 'Engineer' && (
                            <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: '72ch' }}>
                                Network failure taxonomy (packet loss/delay/reorder/corruption; NIC pauses; switch overload; full/partial partitions), timeout semantics vs. node death, unbounded network delays, time-of-day vs. monotonic clocks, NTP sync uncertainty, Google TrueTime [earliest, latest] confidence intervals, synchronized clocks for global snapshots (Spanner), process pause causes (GC, hypervisor, paging, SIGSTOP), lease/lock safety (zombie problem), fencing tokens (ZooKeeper zxid, Kafka epoch numbers), Byzantine fault model, system models (synchronous/partial/async × crash-stop/crash-recovery/Byzantine), knowledge/truth/quorum reasoning.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Unreliable Networks */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Unreliable Networks
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            The distributed systems used in data infrastructure are almost always built on shared, asynchronous networks. The fundamental property of such networks: when you send a message and wait for a response, you cannot distinguish between the following failure scenarios — from the sender's perspective, they all look identical.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '0.875rem', marginBottom: '2.5rem' }}>
                        {networkFailureModes.map((mode, i) => (
                            <div key={mode.mode} className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                                <span style={{
                                    minWidth: '2rem', height: '2rem',
                                    background: `${accentColor}22`,
                                    border: `1px solid ${accentColor}44`,
                                    borderRadius: '6px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: accentColor, fontWeight: 700, fontSize: '0.85rem',
                                    fontFamily: 'var(--font-display)',
                                }}>{i + 1}</span>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                                        <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{mode.mode}</span>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>{mode.symptom}</span>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>{mode.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid #f87171`, marginBottom: '2.5rem' }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>The Fundamental Problem</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            From a sender's perspective, all five scenarios look identical: a timeout. This means you cannot know whether your request was received, processed, or applied when a timeout occurs. Retrying may cause duplicate execution. Not retrying may leave work undone. Idempotent operations (applying the same operation twice is safe) are one design response to this uncertainty.
                        </p>
                    </div>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        Timeouts and Adaptive Timeout Selection
                    </h3>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            How long should a timeout be? Too short: declare healthy nodes dead unnecessarily, triggering expensive failovers and split-brain risks. Too long: the system is slow to detect genuine failures and respond.
                        </p>
                        <p style={{ marginBottom: '1rem' }}>
                            TCP's flow control and congestion control deliberately slow down senders when the network is overloaded — adding latency variance. A good timeout strategy adapts to observed network latency distributions. Systems like Cassandra use an exponentially weighted moving average (EWMA) of response times and set timeouts as a multiple of that average, detecting anomalies dynamically.
                        </p>
                        <p>
                            Network delays in shared cloud environments are highly variable. A packet queued at a switch overload may wait tens of milliseconds before being forwarded. This unbounded queuing makes it impossible to guarantee maximum network latency without dedicated hardware (financial trading systems use kernel bypass networking to achieve microsecond-level predictability).
                        </p>
                    </div>
                </div>
            </section>

            {/* Unreliable Clocks */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Unreliable Clocks
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            Clocks seem simple and fundamental, but in distributed systems they are deeply treacherous. Each machine has a local quartz oscillator clock that drifts over time. NTP attempts to correct this drift by syncing to reference servers, but NTP accuracy is limited by network round-trip time — typically 10-100ms on the public internet.
                        </p>
                        <p>
                            Two types of clocks serve different purposes. Time-of-day clocks (wall clocks) measure absolute calendar time — they can jump backward due to NTP corrections and are not monotonic. Monotonic clocks measure elapsed time since an arbitrary epoch — they always move forward and are safe for measuring durations, but meaningless for comparing timestamps across machines.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gap: '1.25rem', marginBottom: '2.5rem' }}>
                        {clockProblems.map((problem) => (
                            <div key={problem.title} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{problem.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.75rem', fontSize: '0.9rem', lineHeight: 1.6 }}>{problem.description}</p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
                                    <div style={{ background: 'var(--glass-bg)', borderRadius: '8px', padding: '0.75rem 1rem' }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>CONSEQUENCE</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.875rem' }}>{problem.consequence}</p>
                                    </div>
                                    <div style={{ background: 'var(--glass-bg)', borderRadius: '8px', padding: '0.75rem 1rem' }}>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.04em', margin: '0 0 0.25rem' }}>EXAMPLE</p>
                                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.875rem' }}>{problem.example}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {(audience === 'Reviewer' || audience === 'Engineer') && (
                        <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2rem', background: `${accentColor}08` }}>
                            <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>Google Spanner TrueTime: Treating Clock Uncertainty as a First-Class Concern</p>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                                Spanner uses GPS receivers and atomic clocks in each datacenter to achieve ~7ms global clock accuracy. Its TrueTime API returns <code style={{ background: 'var(--glass-bg)', padding: '0.1rem 0.35rem', borderRadius: '4px', color: accentColor, fontSize: '0.85em' }}>[earliest, latest]</code> instead of a single timestamp. If two transactions have non-overlapping confidence intervals, their order is certain. If they overlap, Spanner deliberately waits for the confidence interval to pass before committing — ensuring transaction timestamps reflect causality. This "commit-wait" is why Spanner's write latency is bounded by GPS/atomic clock uncertainty, not just network latency.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Process Pauses and Distributed Locks */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Process Pauses and the Zombie Problem
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            A node in a distributed system can be paused at any point in its execution — for garbage collection, hypervisor scheduling, OS context switches, disk I/O, or memory paging — and may not even know it was paused. While it sleeps, the rest of the world moves on. Leases expire, new leaders are elected, its "valid" lock token is revoked.
                        </p>
                        <p>
                            When the paused node resumes, it believes no time has passed. If it was holding a distributed lock or lease, it may proceed to use data that it no longer has exclusive access to. This is called the <em>zombie problem</em>: a formerly-valid leaseholder acting as if its lease is still valid.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid #f87171` }}>
                            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>The Zombie Scenario</h3>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>
                                Client 1 holds a lease. It pauses for 15 seconds (GC). Lease expires. Client 2 acquires the lease and starts writing. Client 1 resumes, checks its (still locally-valid) lease, and also writes to the same resource. Both writes succeed — file is now corrupted. HBase had exactly this bug.
                            </p>
                        </div>
                        <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: `3px solid #4ade80` }}>
                            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>The Fencing Token Solution</h3>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>
                                Each time a lock is granted, the lock service issues a monotonically increasing fencing token (ZooKeeper: <code style={{ color: accentColor, fontSize: '0.85em' }}>zxid</code> or <code style={{ color: accentColor, fontSize: '0.85em' }}>cversion</code>; Kafka: epoch number). Clients must include the token in write requests. The storage service rejects writes with a lower token than the most recently seen — even if the client believes its lease is valid. Stale writes from zombies are idempotently rejected.
                            </p>
                        </div>
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid #f59e0b`, marginBottom: '2.5rem' }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>STONITH: Shoot The Other Node In The Head</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            Some systems attempt to fence zombies by forcibly shutting down the potentially-stale node (via network disconnection or power cutoff). This is called STONITH. Unfortunately it has problems: it doesn't protect against large network delays (the delayed write may arrive after the STONITH action), it can cause mutual STONITH (both nodes shut each other down), and by the time the zombie is killed the data may already be corrupted. Fencing tokens are a more robust and widely applicable alternative.
                        </p>
                    </div>
                </div>
            </section>

            {/* System Models */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        System Models and Fault Assumptions
                    </h2>
                    <p className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                        To reason about and prove properties of distributed algorithms, we need to formalize what we assume about the system. System models define the bounds on network timing; fault models define how nodes can fail. Real systems are not designed for worst-case models but for the most realistic one.
                    </p>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        Timing Models
                    </h3>
                    <div style={{ overflowX: 'auto', marginBottom: '2rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ background: `${accentColor}15`, borderBottom: `2px solid ${accentColor}33` }}>
                                    {['System Model', 'Network Delay', 'Process Pauses', 'Clock Error', 'Realistic?', 'Algorithm Design'].map((h) => (
                                        <th key={h} style={{ padding: '0.875rem 1rem', textAlign: 'left', color: accentColor, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {systemModels.map((row, i) => (
                                    <tr key={row.model} style={{ borderBottom: '1px solid var(--glass-border)', background: i % 2 === 0 ? 'transparent' : 'var(--glass-bg)' }}>
                                        <td style={{ padding: '0.875rem 1rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{row.model}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.87rem' }}>{row.networkDelay}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.87rem' }}>{row.processPauses}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)', fontSize: '0.87rem' }}>{row.clockError}</td>
                                        <td style={{ padding: '0.875rem 1rem', fontSize: '0.87rem' }}>{row.realWorld}</td>
                                        <td style={{ padding: '0.875rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{row.algorithmDesign}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <h3 className="article-content" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>
                        Fault Models
                    </h3>
                    <div style={{ display: 'grid', gap: '1rem', marginBottom: '2.5rem' }}>
                        {faultModels.map((fault) => (
                            <div key={fault.model} className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                                <div style={{ flex: 1, minWidth: '240px' }}>
                                    <h4 style={{ margin: '0 0 0.35rem', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{fault.model}</h4>
                                    <p style={{ color: 'var(--text-secondary)', margin: '0 0 0.5rem', fontSize: '0.9rem', lineHeight: 1.5 }}>{fault.description}</p>
                                    <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.82rem' }}><strong>Used in: </strong>{fault.usedIn}</p>
                                </div>
                                <span style={{ padding: '0.25rem 0.75rem', borderRadius: '999px', background: 'var(--glass-bg)', color: 'var(--text-muted)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>{fault.realistic}</span>
                            </div>
                        ))}
                    </div>

                    <div className="glass-panel article-content" style={{ padding: '1.5rem', borderLeft: `3px solid ${accentColor}`, marginBottom: '2rem', background: `${accentColor}08` }}>
                        <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>Byzantine Faults in Practice</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.7 }}>
                            In internal datacenter systems, Byzantine faults are rare (hardware bugs do occasionally corrupt data; checksums catch most of these). In public systems (blockchains, peer-to-peer networks), adversarial nodes are a real concern. Byzantine Fault Tolerant (BFT) consensus algorithms like PBFT can tolerate up to ⌊(n-1)/3⌋ Byzantine nodes — but they are significantly more complex and expensive than crash-recovery algorithms like Raft. Most distributed databases and consensus systems (Raft, Paxos, ZooKeeper, etcd) assume non-Byzantine (crash-recovery) faults only.
                        </p>
                    </div>
                </div>
            </section>

            {/* Knowledge, Truth, and Quorums */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '1.5rem', fontFamily: 'var(--font-display)' }}>
                        Knowledge, Truth, and the Majority Rules
                    </h2>
                    <div className="article-content" style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '2rem' }}>
                        <p style={{ marginBottom: '1rem' }}>
                            A node in a distributed system cannot know anything for certain about other nodes — it can only make inferences from the messages it receives (or doesn't receive). A remote node not responding does not mean it is dead. A node that believes it is the leader may have been voted out.
                        </p>
                        <p style={{ marginBottom: '1rem' }}>
                            This epistemic limitation is not an engineering failure — it is a fundamental property of asynchronous systems. The solution is quorums: require a minimum number of nodes to agree before acting. A majority quorum (more than half the nodes) ensures there can only ever be one quorum making a decision at a time — two majorities cannot coexist.
                        </p>
                        <p>
                            This has a philosophical implication: a node must abide by the quorum decision even if it disagrees. If a quorum of nodes declares node X dead, X must step down — even though X is running perfectly fine. <em>"The individual node must abide by the quorum decision."</em> Truth in distributed systems is a social construct determined by majority vote.
                        </p>
                    </div>
                </div>
            </section>

            {/* Mental Models */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <h2 className="article-content" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2rem', fontFamily: 'var(--font-display)' }}>
                        Mental Models
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '3rem' }}>
                        {mentalModels.map((model) => (
                            <div key={model.title} className="glass-panel" style={{ padding: '1.5rem' }}>
                                <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.95rem', fontWeight: 700, color: accentColor, fontFamily: 'var(--font-display)', lineHeight: 1.3 }}>{model.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>{model.body}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Series Footer */}
            <section className="section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div className="glass-panel article-content" style={{ padding: '2rem', textAlign: 'center', background: `${accentColor}08`, border: `1px solid ${accentColor}22` }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem', fontFamily: 'var(--font-display)', letterSpacing: '0.05em' }}>DESIGNING DATA-INTENSIVE APPLICATIONS · 2ND EDITION</p>
                        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>
                            This article is part of an ongoing series distilling DDIA 2nd ed. into structured, audience-aware reading notes. The series covers storage engines, replication, sharding, transactions, distributed systems, and stream processing.
                        </p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', gap: '1rem', flexWrap: 'wrap' }}>
                        <Link href="/knowledge/ddia-ch8-transactions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem', transition: 'border-color 0.2s' }}>
                            ← Ch.8: Transactions
                        </Link>
                        <Link href="/knowledge/ddia-ch10-consistency-consensus" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', padding: '0.75rem 1.25rem', borderRadius: '10px', border: '1px solid var(--glass-border)', background: 'var(--glass-bg)', fontSize: '0.9rem', transition: 'border-color 0.2s' }}>
                            Ch.10: Consistency and Consensus →
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
