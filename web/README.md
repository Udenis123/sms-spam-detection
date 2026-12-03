# SMS Spam Detector — web UI

A Vite + React + TypeScript single-page app that calls the FastAPI service in
[`../api`](../api). Paste an SMS, get *Spam / Not spam* with the probability behind it.

## Run it

The UI needs the API running. **Two terminals, both from the repository root:**

```bash
# terminal 1 - the API
.venv/bin/uvicorn api.main:app --reload
```

```bash
# terminal 2 - the UI
cd web && npm install && npm run dev
```

Then open <http://localhost:5173>.

If the API is not running the header shows **API offline** instead of the model metrics,
and checking a message shows a toast telling you how to start it.

## Configuration

The API base URL is never hard-coded. Copy `.env.example` to `.env` to change it:

```
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## What the page shows

- **Header** — live `GET /health`: which model is loaded and its test metrics, so the page
  always reports what is actually being served rather than numbers typed into the HTML.
- **Message box** — free text, with three one-click examples and a character counter.
- **Threshold** — a searchable select of the useful cut-offs (0.30 / 0.50 / 0.70 / 0.90).
  Sent as `threshold` on the request; leaving it at 0.50 matches the reported metrics.
- **Verdict** — spam or not, the probability, and a bar with the threshold marked on it so
  the decision is explainable rather than asserted.
- **"What the model actually read"** — the cleaned text the model scored, with links, phone
  numbers and digits replaced by tokens. Useful when a prediction looks surprising.

## Layout

```
src/
  lib/            api.ts (globalFetch + assertApiOk), api-base-url.ts, utils.ts (cn)
  components/ui/  shadcn primitives: button, card, textarea, badge, popover, command
  features/spam-check/
                  api.ts     typed services over globalFetch
                  hooks.ts   TanStack Query: useHealth, useCheckMessage
                  types.ts   Prediction, Health, threshold options
                  MessageForm / ThresholdSelect / VerdictCard / ModelInfo
  pages/          SpamCheckerPage.tsx
```

Every request goes through `globalFetch` and is unwrapped by `assertApiOk`, so React Query
mutations reject properly and errors surface as toasts. No component calls `fetch` directly.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | dev server on :5173 |
| `npm run build` | type-check and build to `dist/` |
| `npm run lint` | `tsc --noEmit` |
| `npm run preview` | serve the production build |
