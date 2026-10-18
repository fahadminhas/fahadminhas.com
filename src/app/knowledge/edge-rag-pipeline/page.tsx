'use client';

import React from 'react';
import Link from 'next/link';
import { useAudience } from '@/components/AudienceContext';

export default function EdgeRagPipelineArticle() {
    const { audience } = useAudience();

    return (
        <div>
            <section className="section" style={{ background: 'var(--bg-secondary)', paddingBottom: '3rem' }}>
                <div className="container">
                    <Link href="/knowledge" style={{ display: 'inline-block', marginBottom: '2rem', color: 'var(--accent-blue)', textDecoration: 'none', fontWeight: 600 }}>
                        ← Back to Knowledge Hub
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <span style={{
                            display: 'inline-block', padding: '0.3rem 0.8rem',
                            borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700,
                            textTransform: 'uppercase', letterSpacing: '0.06em',
                            background: 'var(--accent-blue)22', color: 'var(--accent-blue)',
                            border: '1px solid var(--accent-blue)44'
                        }}>
                            Architecture
                        </span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>March 2026 · 12 min read</span>
                    </div>
                    <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', lineHeight: 1.2 }}>Building a Zero-Latency RAG Pipeline on the Edge</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.25rem', maxWidth: '800px', lineHeight: 1.6 }}>
                        {audience === 'Layman' && 'Learn how to build a system that lets anyone ask questions to a massive pile of government documents and get back instant, clear answers.'}
                        {audience === 'Reviewer' && 'A comprehensive guide to architecting a production Retrieval-Augmented Generation pipeline using Cloudflare Vectorize and Workers AI for public-sector knowledge access.'}
                        {audience === 'Engineer' && 'Deep dive into embedding pipeline design: NDJSON vector ingestion, cosine-similarity k-NN search at the edge, and SSE-streamed Llama-3 inference via Pages Functions.'}
                    </p>
                </div>
            </section>

            <section className="section" style={{ paddingTop: '3rem' }}>
                <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
                    <div className="article-content" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-primary)' }}>
                        
                        <h2>Introduction</h2>
                        <p>
                            Traditional RAG (Retrieval-Augmented Generation) applications rely on a monolithic backend to handle vector embeddings, database lookups, and LLM generation. But what happens when you move this entire process to the edge?
                        </p>
                        <p>
                            In this article, we break down the architecture behind our public-sector EDW AI Assistant, detailing the benefits and technical challenges of executing a fully serverless, edge-first RAG pipeline.
                        </p>

                        {audience !== 'Layman' && (
                            <>
                                <h2>The Architecture at a Glance</h2>
                                <p>
                                    Our architecture utilizes Cloudflare's ecosystem to minimize cold starts and reduce latency to the end user. Here is the life cycle of a single request:
                                </p>
                                <ol style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li><strong>User Input:</strong> A query is sent from the Next.js client to a Cloudflare Pages Function.</li>
                                    <li><strong>Embedding Generation:</strong> The Function calls Cloudflare Workers AI with the `bge-base-en-v1.5` model to vectorize the query.</li>
                                    <li><strong>Vector Search:</strong> The vectorized query is matched against Cloudflare Vectorize (our Vector Database) using a k-Nearest Neighbors (k-NN) search.</li>
                                    <li><strong>Context Injection:</strong> The top matching internal documents are concatenated and injected into the LLM context window.</li>
                                    <li><strong>Response Stream:</strong> Workers AI generates an answer using `llama-3-8b-instruct`, streaming Server-Sent Events (SSE) back to the user in real-time.</li>
                                </ol>
                            </>
                        )}

                        {audience === 'Engineer' && (
                            <>
                                <h2>Technical Deep Dive: Vector Insertion</h2>
                                <p>
                                    To initialize the pipeline, documents must be processed and embedded. We utilize NDJSON (Newline Delimited JSON) to batch-upload vectors into Cloudflare Vectorize, ensuring efficient ingestion. Below is a conceptual snippet showing how we handle the insertion via the Wrangler API:
                                </p>
                                <div className="glass-panel" style={{ padding: '1.5rem', background: '#0d1117', overflowX: 'auto', borderRadius: '8px' }}>
                                    <pre style={{ margin: 0, color: '#c9d1d9', fontSize: '0.9rem', fontFamily: 'monospace' }}>
                                        <code>{`// Uploading generated vectors to Vectorize
const batchUpload = async (vectors) => {
  const ndjsonData = vectors.map(v => JSON.stringify({
    id: v.id,
    values: v.values,
    metadata: v.metadata
  })).join('\\n');

  await fetch(\`https://api.cloudflare.com/client/v4/accounts/\${ACCOUNT_ID}/vectorize/indexes/\${INDEX_NAME}/insert\`, {
    method: 'POST',
    headers: {
      'Authorization': \`Bearer \${API_TOKEN}\`,
      'Content-Type': 'application/x-ndjson'
    },
    body: ndjsonData
  });
};`}</code>
                                    </pre>
                                </div>
                            </>
                        )}

                        <h2>Why Move to the Edge?</h2>
                        <p>
                            Moving inference and search to the edge brings compute physically closer to the user. Instead of routing traffic to a centralized server in us-east-1, the RAG sequence executes on the CDN node nearest to the user. 
                        </p>
                        <p>
                            This reduces time-to-first-token (TTFT) significantly, making conversational AI feel snappy and responsive, which is critical when navigating complex policies and internal documentation.
                        </p>

                        <div className="glass-panel" style={{ marginTop: '2rem', padding: '2rem', borderLeft: '4px solid var(--accent-blue)' }}>
                            <h3 style={{ marginTop: 0 }}>The Conclusion</h3>
                            <p style={{ marginBottom: 0 }}>
                                By leveraging serverless GPU instances and edge-native vector databases, we are able to provide enterprise-grade, domain-specific AI queries without the overhead of maintaining constantly running infrastructure.
                            </p>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
}
