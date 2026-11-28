---
title: "Building a Zero-Latency RAG Pipeline on the Edge"
summary: "Deep dive into embedding pipeline design: NDJSON vector ingestion, cosine-similarity k-NN search at the edge, and SSE-streamed Llama-3 inference via Pages Functions."
track: AI
updated: 2026-03-24
draft: true
---
## Introduction

Traditional RAG (Retrieval-Augmented Generation) applications rely on a monolithic backend to handle vector embeddings, database lookups, and LLM generation. But what happens when you move this entire process to the edge?

In this article, we break down the architecture behind our public-sector EDW AI Assistant, detailing the benefits and technical challenges of executing a fully serverless, edge-first RAG pipeline.

## The Architecture at a Glance

Our architecture utilizes Cloudflare's ecosystem to minimize cold starts and reduce latency to the end user. Here is the life cycle of a single request:

1.  **User Input:** A query is sent from the Next.js client to a Cloudflare Pages Function.
2.  **Embedding Generation:** The Function calls Cloudflare Workers AI with the \`bge-base-en-v1.5\` model to vectorize the query.
3.  **Vector Search:** The vectorized query is matched against Cloudflare Vectorize (our Vector Database) using a k-Nearest Neighbors (k-NN) search.
4.  **Context Injection:** The top matching internal documents are concatenated and injected into the LLM context window.
5.  **Response Stream:** Workers AI generates an answer using \`llama-3-8b-instruct\`, streaming Server-Sent Events (SSE) back to the user in real-time.

## Technical Deep Dive: Vector Insertion

To initialize the pipeline, documents must be processed and embedded. We utilize NDJSON (Newline Delimited JSON) to batch-upload vectors into Cloudflare Vectorize, ensuring efficient ingestion. Below is a conceptual snippet showing how we handle the insertion via the Wrangler API:

```
// Uploading generated vectors to Vectorize
const batchUpload = async (vectors) => {
  const ndjsonData = vectors.map(v => JSON.stringify({
    id: v.id,
    values: v.values,
    metadata: v.metadata
  })).join('\n');

  await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/vectorize/indexes/${INDEX_NAME}/insert`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/x-ndjson'
    },
    body: ndjsonData
  });
};
```

## Why Move to the Edge?

Moving inference and search to the edge brings compute physically closer to the user. Instead of routing traffic to a centralized server in us-east-1, the RAG sequence executes on the CDN node nearest to the user.

This reduces time-to-first-token (TTFT) significantly, making conversational AI feel snappy and responsive, which is critical when navigating complex policies and internal documentation.

### The Conclusion

By leveraging serverless GPU instances and edge-native vector databases, we are able to provide enterprise-grade, domain-specific AI queries without the overhead of maintaining constantly running infrastructure.
