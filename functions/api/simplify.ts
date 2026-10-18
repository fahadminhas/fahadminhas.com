// @ts-ignore
export const onRequestPost = async (context: any) => {
    const { request, env } = context;

    try {
        const body = await request.json();
        const { text, targetLevel } = body;

        if (!text) {
            return new Response(JSON.stringify({ error: "Text is required" }), { status: 400 });
        }

        if (!env.AI) {
            return new Response(JSON.stringify({ error: "Missing Cloudflare AI binding" }), { status: 500 });
        }

        const systemPrompt = `You are an expert educational AI assistant. Your task is to rewrite a given academic or complex text to match a specific reading level.
Target reading level: ${targetLevel || '8th grade'}.
Rules:
- Use simpler vocabulary while maintaining accuracy.
- Keep sentences short and clear.
- Do NOT add information not present in the original text.
- Return ONLY the simplified text, with no preamble or explanation.`;

        const stream = await env.AI.run('@cf/meta/llama-3-8b-instruct', {
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: `Please simplify this text:\n\n${text}` }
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
