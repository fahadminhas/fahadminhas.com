// @ts-ignore
export const onRequestPost = async (context: any) => {
    const { request, env } = context;

    try {
        const body = await request.json();
        const query = body.query;

        if (!query) {
            return new Response(JSON.stringify({ error: "Query is required" }), { status: 400 });
        }

        if (!env.AI || !env.VECTORIZE) {
            return new Response(JSON.stringify({ error: "Missing Cloudflare bindings (AI or VECTORIZE)" }), { status: 500 });
        }

        // 1. Generate text embeddings
        const embedResponse = await env.AI.run('@cf/baai/bge-base-en-v1.5', { text: [query] });
        const queryVector = embedResponse.data[0];

        // 2. Query Vectorize Database
        const matches = await env.VECTORIZE.query(queryVector, { topK: 3, returnMetadata: 'all' });

        // 3. Construct context
        let contextText = "";
        if (matches.matches && matches.matches.length > 0) {
            contextText = matches.matches.map((m: any) => {
                return `Title: ${m.metadata.title}\nText: ${m.metadata.text}`;
            }).join("\n\n---\n\n");
        }

        // 4. Return as SSE stream from LLM
        const systemPrompt = `You are an expert AI assistant providing detailed, highly accurate answers based strictly on the provided Federal Aviation Administration (FAA) public records context.\nIf the answer is not contained in the context, you must state: "I cannot definitively answer this based on the provided public records."\n\nPublic Records Context:\n${contextText}`;

        const stream = await env.AI.run('@cf/meta/llama-3-8b-instruct', {
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: query }
            ],
            stream: true,
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache',
                'Connection': 'keep-alive'
            },
        });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message || "Internal Server Error" }), { status: 500 });
    }
};
