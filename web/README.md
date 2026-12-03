# SMS Spam Detector — web UI

A Vite + React + TypeScript single-page app that calls the FastAPI service in
[`../api`](../api). Paste an SMS in any of twelve languages, get *Spam / Not spam* with
the probability behind it.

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

A robot, the message box, a language picker, and the **Check** button.

### The robot

The model, with a face. It has five states, and they are how the page says what it is
doing without a paragraph of text:

| State | When | What it does |
|---|---|---|
| `idle` | nothing happening | slow bob, occasional blink, antenna glowing softly |
| `reading` | while you are typing | pupils sweep left-to-right and drop a line, faster antenna |
| `thinking` | while the API is scoring | pupils orbit, mouth becomes three pulsing dots |
| `spam` | verdict is spam | turns red, frowns, gives a short alarmed shake |
| `safe` | verdict is not spam | turns green and smiles |

Typing is detected in `MessageForm` (it owns the textarea) by `useIsTyping`, and reported
up; `SpamCheckerPage` derives the state from typing, pending and the last verdict, in that
order of precedence.

A local English check answers in a few milliseconds, so `useMinimumDuration` holds
`thinking` on screen for 750 ms. The floor is for the person reading the page, not the
model — without it the state would flash past unseen and the page would look inert.

Once you check a message, a verdict card appears with the score as a ring that sweeps up
to it, the verdict, and an expander holding the cleaned text the model actually scored —
useful when a prediction looks surprising.

The threshold is left to the service default (0.5), the value the reported metrics were
measured at. To use a different one, set `SPAM_THRESHOLD` on the API.

### Other languages

The classifier reads English only. Pick a language other than English and the API
translates the message first, then scores the translation. The card then shows the
translation trail — what you typed, what it became — because a loose translation can
change the verdict, and you should be able to see that rather than guess at it.

Language is picked, never detected: `langdetect` reads Kinyarwanda as Swahili and Swahili
as Indonesian, so auto-detection would quietly translate from the wrong language for the
two that matter most here.

### Motion

Entrances, the score ring and every robot state are **CSS animations**, not JavaScript
ones. Each keyframe
declares only `from`; the implicit `to` is the element's own resting style. That makes the
resting style the visible one, so if the animation never runs — a tab backgrounded during
load, where `requestAnimationFrame` is throttled, or `prefers-reduced-motion` — the content
is simply there. A JS entrance starting at `opacity: 0` has no such floor and paints
nothing. (This is not hypothetical: the first version used framer-motion and rendered a
blank page under exactly that condition.)

## Layout

```
src/
  lib/            api.ts (globalFetch + assertApiOk), api-base-url.ts, utils.ts (cn)
  components/     AuroraBackground.tsx, ProbabilityRing.tsx, RobotAvatar.tsx
  hooks/          useIsTyping.ts, useMinimumDuration.ts
  components/ui/  shadcn primitives: button, card, textarea, popover, command
  features/spam-check/
                  api.ts          typed services over globalFetch
                  hooks.ts        TanStack Query: useCheckMessage, useLanguages
                  types.ts        Prediction, CheckMessageInput, Language
                  LanguageSelect  searchable combobox (Popover + cmdk)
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
