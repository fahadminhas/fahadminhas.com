'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function WasmEdgeInferenceArticle() {
    const { audience } = useAudience();

    return (
        <div>
            {/* Hero */}
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingBottom: '3rem' }}>
                <div className="container">
                    <Link href="/knowledge" style={{ display: 'inline-block', marginBottom: '2rem', color: 'var(--accent-red)', textDecoration: 'none', fontWeight: 600 }}>
                        &#8592; Back to Knowledge Hub
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <span style={{
                            display: 'inline-block', padding: '0.3rem 0.8rem',
                            borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700,
                            textTransform: 'uppercase', letterSpacing: '0.06em',
                            background: 'var(--accent-red)22', color: 'var(--accent-red)',
                            border: '1px solid var(--accent-red)44'
                        }}>
                            Privacy &amp; Education
                        </span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>February 2026 &middot; 9 min read</span>
                    </div>
                    <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', lineHeight: 1.2 }}>Private AI in the Classroom: WebAssembly Inference on the Edge</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', maxWidth: '800px', lineHeight: 1.6 }}>
                        {audience === 'Layman' && 'Discover how students can use powerful AI tutors that run right in their browser\u2014and their data is never sent anywhere.'}
                        {audience === 'Reviewer' && 'Exploring the architecture of privacy-preserving educational AI, using WASM-compiled GGUF models for zero-network-payload inference.'}
                        {audience === 'Engineer' && 'SIMD-accelerated 4-bit quantization via llama.cpp compiled to WASM; memory-mapped model caching via IndexedDB for sub-100ms cold-start.'}
                    </p>
                </div>
            </section>

            {/* Article Body */}
            <section className="section" style={{ paddingTop: '3rem' }}>
                <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-primary)' }}>

                        {/* ── Section 1: The Privacy Dilemma ── */}
                        <h2>The Privacy Dilemma in EdTech</h2>
                        <p>
                            Integrating Large Language Models (LLMs) into K-12 education has historically faced one massive hurdle: <strong>student data privacy</strong>. Sending children&apos;s conversations or schoolwork to external API providers raises significant FERPA and COPPA compliance issues. Even anonymized telemetry can be problematic when the subjects are minors.
                        </p>
                        <p>
                            The solution? <strong>Don&apos;t send the data anywhere.</strong> Run the model directly inside the student&apos;s web browser using WebAssembly.
                        </p>

                        {/* ── Section 2: How WASM Changes the Game ── */}
                        <h2>How WebAssembly Changes the Game</h2>
                        {audience === 'Layman' && (
                            <p>
                                WebAssembly (WASM) is a technology that lets your browser run programs almost as fast as an app installed on your computer. Instead of asking a cloud server to &ldquo;think&rdquo; for the student, we package the AI brain into a file that the browser downloads once and keeps. After that first download, every question a student asks is answered <em>right on their own device</em>&mdash;no internet needed, no data leaves the machine.
                            </p>
                        )}
                        {audience === 'Reviewer' && (
                            <>
                                <p>
                                    WASM allows pre-compiled C/C++ code to execute inside the browser sandbox at near-native speeds. By compiling <code>llama.cpp</code> to WebAssembly, we load a quantized LLM directly into the client&apos;s RAM and execute inference using the device&apos;s own CPU or WebGPU implementation.
                                </p>
                                <p>
                                    This means <strong>network traffic drops to zero</strong> once the model is downloaded. The student can interact with the AI completely offline, and the school district never has to worry about data exfiltration.
                                </p>
                            </>
                        )}
                        {audience === 'Engineer' && (
                            <>
                                <p>
                                    WASM allows pre-compiled C/C++ code to execute inside the browser sandbox at near-native speeds. By compiling <code>llama.cpp</code>&mdash;specifically with <code>-msimd128</code> for 128-bit SIMD on all modern browsers&mdash;we load a 4-bit quantized GGUF model directly into the client&apos;s linear memory and issue matrix multiplications on the device&apos;s own CPU.
                                </p>
                                <p>
                                    Where WebGPU is available (Chrome 113+, Edge 113+), we offload the <code>mul_mat</code> kernels to the GPU via compute shaders, achieving a 3&ndash;5&times; throughput improvement over the WASM-only path.
                                </p>
                            </>
                        )}

                        {/* ── Section 3: Model Delivery & Caching ── */}
                        <h2>Model Delivery and Caching</h2>
                        {audience === 'Layman' && (
                            <p>
                                The AI model is a large file (about 2&ndash;4 GB). We download it in the background the first time a student opens the page. After that, the browser remembers it&mdash;just like caching a website&mdash;so the next visit loads instantly without redownloading anything.
                            </p>
                        )}
                        {audience !== 'Layman' && (
                            <>
                                <p>
                                    Downloading a 1.5&ndash;4 GB model file on every page load is unfeasible. We solve this with a two-layer caching strategy:
                                </p>
                                <ol style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li><strong>First visit:</strong> The model is fetched over HTTP/3 with chunked transfer encoding. A Service Worker intercepts the response and streams each chunk into IndexedDB via a cursor-based write.</li>
                                    <li><strong>Subsequent visits:</strong> The Service Worker serves the model directly from IndexedDB, achieving sub-100ms cold-start for the inference engine.</li>
                                    <li><strong>Integrity check:</strong> A SHA-256 manifest is compared on each load. If the hash diverges (new model version deployed), the cache is invalidated and a background re-fetch is triggered.</li>
                                </ol>
                            </>
                        )}

                        {audience === 'Engineer' && (
                            <>
                                <h2>Technical Deep Dive: Inference Pipeline</h2>
                                <div className="glass-panel" style={{ padding: '1.5rem', background: '#0d1117', overflowX: 'auto', borderRadius: '8px' }}>
                                    <pre style={{ margin: 0, color: '#c9d1d9', fontSize: '0.9rem', fontFamily: 'monospace' }}>
{`// Web Worker inference with WebLLM
import { CreateWebWorkerMLCEngine } from "@mlc-ai/web-llm";

async function initializeModel() {
  const worker = new Worker(
    new URL('./worker.js', import.meta.url),
    { type: 'module' }
  );

  const engine = await CreateWebWorkerMLCEngine(
    worker,
    "Llama-3.2-1B-Instruct-q4f32_1-MLC",
    {
      initProgressCallback: (p) =>
        postMessage({ type: "progress", text: p.text }),
    }
  );

  const stream = await engine.chat.completions.create({
    messages: [
      { role: "system", content: "You are a helpful tutor." },
      { role: "user",   content: "Explain photosynthesis." },
    ],
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content || "";
    postMessage({ type: "token", text: delta });
  }
}`}
                                    </pre>
                                </div>
                                <p>
                                    Coupled with WebGPU acceleration, we achieve 30&ndash;50 tokens/second on mid-range consumer hardware (Apple M1, Intel Iris Xe). The entire pipeline runs in a dedicated Web Worker, keeping the main thread free for smooth UI interactions.
                                </p>
                            </>
                        )}

                        {/* ── Section 4: Cost & Scalability ── */}
                        <h2>Cost Savings and Scalability</h2>
                        <p>
                            Beyond privacy, there is a tremendous economic incentive. Providing a cloud-based AI tutor to 100,000 students could cost a district tens of thousands of dollars per month in API fees. By offloading compute to the student&apos;s device, <strong>the per-query cost for the school district drops to zero</strong>.
                        </p>
                        {audience !== 'Layman' && (
                            <div className="glass-panel" style={{ padding: '1.5rem' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                            <th style={{ textAlign: 'left', padding: '0.5rem' }}>Metric</th>
                                            <th style={{ textAlign: 'right', padding: '0.5rem' }}>Cloud API</th>
                                            <th style={{ textAlign: 'right', padding: '0.5rem' }}>WASM Edge</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                            <td style={{ padding: '0.5rem' }}>Monthly cost (100k students)</td>
                                            <td style={{ textAlign: 'right', padding: '0.5rem' }}>~$12,000</td>
                                            <td style={{ textAlign: 'right', padding: '0.5rem', color: 'var(--accent-green)' }}>$0</td>
                                        </tr>
                                        <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                            <td style={{ padding: '0.5rem' }}>Data leaves device?</td>
                                            <td style={{ textAlign: 'right', padding: '0.5rem' }}>Yes</td>
                                            <td style={{ textAlign: 'right', padding: '0.5rem', color: 'var(--accent-green)' }}>No</td>
                                        </tr>
                                        <tr>
                                            <td style={{ padding: '0.5rem' }}>Offline capable?</td>
                                            <td style={{ textAlign: 'right', padding: '0.5rem' }}>No</td>
                                            <td style={{ textAlign: 'right', padding: '0.5rem', color: 'var(--accent-green)' }}>Yes</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* ── Conclusion ── */}
                        <div className="glass-panel" style={{ marginTop: '2rem', padding: '2rem', borderLeft: '4px solid var(--accent-red)' }}>
                            <h3 style={{ marginTop: 0 }}>Conclusion</h3>
                            <p style={{ marginBottom: 0 }}>
                                By fusing modern web standards (WASM, WebGPU, Service Workers) with highly optimized open-source LLMs, we unlock a paradigm where powerful AI tools can be deployed securely and equitably in schools worldwide&mdash;without a single byte of student data ever leaving the device.
                            </p>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
