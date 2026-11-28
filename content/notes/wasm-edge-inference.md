---
title: "Private AI in the Classroom: WebAssembly Inference on the Edge"
summary: "SIMD-accelerated 4-bit quantization via `llama.cpp` compiled to WASM; memory-mapped model caching via IndexedDB for sub-100ms cold-start."
track: AI
updated: 2026-03-24
draft: true
---
## The Privacy Dilemma in EdTech

Integrating Large Language Models (LLMs) into K-12 education has historically faced one massive hurdle: **student data privacy**. Sending children's conversations or schoolwork to external API providers raises significant FERPA and COPPA compliance issues. Even anonymized telemetry can be problematic when the subjects are minors.

The solution? **Don't send the data anywhere.** Run the model directly inside the student's web browser using WebAssembly.

## How WebAssembly Changes the Game

WASM allows pre-compiled C/C++ code to execute inside the browser sandbox at near-native speeds. By compiling `llama.cpp`—specifically with `-msimd128` for 128-bit SIMD on all modern browsers—we load a 4-bit quantized GGUF model directly into the client's linear memory and issue matrix multiplications on the device's own CPU.

Where WebGPU is available (Chrome 113+, Edge 113+), we offload the `mul_mat` kernels to the GPU via compute shaders, achieving a 3–5× throughput improvement over the WASM-only path.

## Model Delivery and Caching

Downloading a 1.5–4 GB model file on every page load is unfeasible. We solve this with a two-layer caching strategy:

1.  **First visit:** The model is fetched over HTTP/3 with chunked transfer encoding. A Service Worker intercepts the response and streams each chunk into IndexedDB via a cursor-based write.
2.  **Subsequent visits:** The Service Worker serves the model directly from IndexedDB, achieving sub-100ms cold-start for the inference engine.
3.  **Integrity check:** A SHA-256 manifest is compared on each load. If the hash diverges (new model version deployed), the cache is invalidated and a background re-fetch is triggered.

## Technical Deep Dive: Inference Pipeline

// Web Worker inference with WebLLM
import { CreateWebWorkerMLCEngine } from "@mlc-ai/web-llm";

async function initializeModel() {
  const worker = new Worker(
    new URL('./worker.js', import.meta.url),
    { type: 'module' }
  );

  const engine = await CreateWebWorkerMLCEngine(
    worker,
    "Llama-3.2-1B-Instruct-q4f32\_1-MLC",
    {
      initProgressCallback: (p) =>
        postMessage({ type: "progress", text: p.text }),
    }
  );

  const stream = await engine.chat.completions.create({
    messages: \[
      { role: "system", content: "You are a helpful tutor." },
      { role: "user",   content: "Explain photosynthesis." },
    \],
    stream: true,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices\[0\]?.delta?.content || "";
    postMessage({ type: "token", text: delta });
  }
}

Coupled with WebGPU acceleration, we achieve 30–50 tokens/second on mid-range consumer hardware (Apple M1, Intel Iris Xe). The entire pipeline runs in a dedicated Web Worker, keeping the main thread free for smooth UI interactions.

## Cost Savings and Scalability

Beyond privacy, there is a tremendous economic incentive. Providing a cloud-based AI tutor to 100,000 students could cost a district tens of thousands of dollars per month in API fees. By offloading compute to the student's device, **the per-query cost for the school district drops to zero**.

| Metric | Cloud API | WASM Edge |
| --- | --- | --- |
| Monthly cost (100k students) | ~$12,000 | $0 |
| Data leaves device? | Yes | No |
| Offline capable? | No | Yes |

### Conclusion

By fusing modern web standards (WASM, WebGPU, Service Workers) with highly optimized open-source LLMs, we unlock a paradigm where powerful AI tools can be deployed securely and equitably in schools worldwide—without a single byte of student data ever leaving the device.
