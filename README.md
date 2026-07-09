# Research Paper Reading Tracker — Frontend

React (Vite + TypeScript) frontend for a research paper reading tracker: add
papers, browse/filter a library, and view reading analytics. Built with
Tailwind CSS, shadcn/ui, and Recharts.

This repo is frontend-only. It needs the companion Express + Postgres API
running somewhere reachable — see
[QuickReply.ai backend](https://github.com/AnKiTa2456) (or wherever you've
deployed it) for that half.

## Local development

```bash
npm install
npm run dev   # http://localhost:5173
```

In dev, `/api/*` requests are proxied to `http://localhost:4000` (see
`vite.config.ts`), so make sure the backend is running there.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | In production only | Base URL of the deployed backend, e.g. `https://your-backend.onrender.com`. Leave unset for local dev. |

Copy `.env.example` to `.env` to set it locally if you're pointing at a
non-default backend.

## Deploying to Vercel

1. Import this repo in Vercel (framework preset: Vite).
2. Set the `VITE_API_URL` environment variable to your deployed backend's URL.
3. Deploy — build command `npm run build`, output directory `dist` (Vercel's
   Vite preset sets these automatically).

Without `VITE_API_URL` set to a real backend, the app will build and render,
but every API call (add paper, library, analytics) will fail since there's no
backend on the same origin as the Vercel deployment.

## Pages

- **Add Paper** — title, first author, research domain, reading stage,
  citation count, impact score, date added.
- **Paper Library** — table with multi-select filters (reading stage, domain,
  impact score) and a date-added range filter.
- **Analytics** — funnel chart, citations-vs-impact scatter plot, stacked bar
  chart (domain × reading stage), and summary stats.
