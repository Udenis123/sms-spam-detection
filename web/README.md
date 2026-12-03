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

If the API is not running, checking a message shows a toast telling you how to start it.

## Configuration

The API base URL is never hard-coded. Copy `.env.example` to `.env` to change it:

```
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## What the page shows

Three things, deliberately: the title, the message box, and the **Check** button.

Once you check a message, a verdict card appears below with the probability and a bar
showing where the decision threshold sits, plus an expander with the cleaned text the
model actually scored — useful when a prediction looks surprising.

The threshold is left to the service default (0.5), the value the reported metrics were
measured at. To use a different one, set `SPAM_THRESHOLD` on the API.

## Layout

```
src/
  lib/            api.ts (globalFetch + assertApiOk), api-base-url.ts, utils.ts (cn)
  components/ui/  shadcn primitives: button, card, textarea
  features/spam-check/
                  api.ts     typed service over globalFetch
                  hooks.ts   TanStack Query: useCheckMessage
                  types.ts   Prediction, CheckMessageInput
                  MessageForm / VerdictCard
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
