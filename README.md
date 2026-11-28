# fahadminhas.com

Source for [fahadminhas.com](https://fahadminhas.com): notes, projects and a daily log as I work from data engineering towards machine learning and AI.

- `content/notes/` — reading notes (Markdown with frontmatter)
- `content/projects/` — project write-ups
- `content/log/` — one file per working day
- `src/lib/now.ts` — the "Now" page
- `functions/api/rag.ts` — the CivicRAG Pages Function (Workers AI + Vectorize)

Built with Next.js (static export) and deployed on Cloudflare Pages.

```bash
npm ci
npm run dev            # local preview
SHOW_DRAFTS=1 npm run dev  # include draft notes
npm run build          # static export to out/
```
