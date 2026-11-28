'use client';

import { useRef, useState } from 'react';

// Calls the real Pages Function at /api/rag, which streams Workers AI output as server-sent events.
export default function RagDemo() {
  const [q, setQ] = useState('How high can a commercial drone fly?');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim() || busy) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);
    setAnswer('');
    setError('');
    try {
      const res = await fetch('/api/rag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q.trim() }),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) {
        const msg = await res.text().catch(() => '');
        throw new Error(msg ? `The demo returned an error: ${msg.slice(0, 200)}` : `The demo returned HTTP ${res.status}.`);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() ?? '';
        for (const line of lines) {
          const data = line.replace(/^data:\s?/, '').trim();
          if (!line.startsWith('data:') || !data || data === '[DONE]') continue;
          try {
            const tok = JSON.parse(data).response;
            if (tok) setAnswer((a) => a + tok);
          } catch {
            /* ignore keep-alive or partial frames */
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError(
          (err as Error).message.startsWith('The demo')
            ? (err as Error).message
            : 'Could not reach the demo. It only runs on the deployed site, not in local development.',
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="demo" aria-live="polite">
      <form onSubmit={ask}>
        <label htmlFor="rag-q" className="visually-hidden">Question about US drone rules</label>
        <input id="rag-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about US drone rules" />
        <button type="submit" disabled={busy}>{busy ? 'Answering' : 'Ask'}</button>
      </form>
      {answer ? <div className="answer">{answer}</div> : null}
      {error ? <div className="error">{error}</div> : null}
    </div>
  );
}
