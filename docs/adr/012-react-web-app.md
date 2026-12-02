# ADR-012: The public demo is a React app built with Vite

**Status:** Accepted · 2026-12-02 · Amends [ADR-001](001-stack-minimalism.md) · Supersedes the
no-JavaScript part of [ADR-010](010-static-showcase.md) · Decision
[D-017](../06_DECISION_LOG.md)

## Context

ADR-001 ruled out frontend frameworks because Streamlit gave an interactive UI from one Python
file and every extra tool was learning cost. ADR-010 then moved the public demo to static
pages with no JavaScript. The owner rejected that page as a document rather than a product:
a visitor could not tell what to put in, what came out, or how to use it.

The approved design needs state that plain templates do not hold well: switching postings,
selecting a field and scrolling the posting to its quote, a decision with a required reason,
a guided first visit, two languages, and animation between states.

## Decision

Build the public demo as a React app with Vite and TypeScript in `web/`, deployed to the
existing GitHub Pages address.

- **The engine owns the evidence.** `uv run python -m toutoule.site --out web/public` writes
  `cases.json`: the saved cases, the posting text, and the start and end of every verified
  quote, computed with `extract.normalize_text`, the same normalization that verified it. The
  app never decides what counts as found.
- **The app only displays.** It never calls a model and never sends posting text anywhere.
- **Open-source pieces, each for one job:** `motion` (animation), `driver.js` (first-visit
  guide, MIT), `lucide-react` (icons), `@fontsource` packages (self-hosted fonts).
- **Tests:** Vitest with Testing Library for the rules the page shows (a stated field shows
  its quote, an unstated one shows "Not stated", a HARD flag needs confirming, a rejection
  needs a reason); pytest for the exported positions.

React is a library for building a page out of components that redraw when their data
changes. Vite is the build tool that turns those components into the plain files Pages serves.

## Options considered

| Option | Why not |
|---|---|
| Restyle the static pages | Cannot hold the interactions the approved design needs |
| Hand-written JavaScript | Possible (the first prototype was), but state handling grows fragile as features are added |
| Next.js | Server features GitHub Pages cannot run; more to learn |

## Consequences

- **Positive:** the demo behaves like a product; the owner already uses React and Vite on his
  personal site.
- **Negative:** a second toolchain (Node, npm, a lockfile) next to Python, and a second test
  runner in CI.
- **Negative:** the Streamlit app and the web app show the same `TriageView` in two places; a
  new field must be added to both.
- ADR-001's other exclusions (vector databases, orchestration libraries, fine-tuning) stand.
