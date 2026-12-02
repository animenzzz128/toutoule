# ADR-010: A static showcase on GitHub Pages, rendered at build time

**Status:** Accepted · 2026-12-02 · Amends [ADR-001](001-stack-minimalism.md) · Decision
[D-016](../06_DECISION_LOG.md)

## Context

The public demo is a Streamlit app on Streamlit Community Cloud. The free tier hibernates
after a period without visitors, so an interviewer can land on a wake-up screen instead of
the product, and the page's look is limited to what Streamlit draws. Since A4 the demo can
show three saved triage results on the sample profile without any model call.

GitHub Pages serves static files only. There is no server, so there is nowhere to keep an
Anthropic API key: a key shipped to the browser can be read and spent by anyone.

## Decision

Publish a static showcase to GitHub Pages, built from the saved cases:

- `toutoule.site` reads `data/demo/*.json` through `demo.list_records()`, so the same
  Pydantic validation that guards the Streamlit examples guards the site.
- It renders Jinja2 templates in `web/templates/` to plain HTML in `_site/`, with
  autoescaping on: company, title, quotes and URLs come from job postings and must never be
  read as HTML. Only `http(s)` URLs become links.
- No JavaScript and no frontend framework. The page is HTML and one CSS file.
- A GitHub Actions workflow builds and deploys it on every push to `main`; CI builds it on
  every pull request.

The site makes no model call. Trying a new posting stays in the local Streamlit app, and a
live backend is a separate, optional decision (Phase G, ADR-011).

Jinja2 is a template engine: an HTML file with blanks that Python fills in. It was already
installed as a dependency of Streamlit; it is now declared directly.

## Options considered

| Option | Why not |
|---|---|
| Keep Streamlit Cloud as the front door | Hibernation; limited control of the page |
| React / Next.js on Pages | ADR-001 and D-013; a second language for the evidence rules; nothing here needs client-side state |
| Bring-your-own-key in the browser | The quote verification and rules R1–R6 would have to be re-written in JavaScript, duplicating the non-negotiable checks |
| Static page + hosted backend now | Monthly cost and abuse control before the static page exists; deferred to Phase G |

## Consequences

- **Positive:** the front door loads instantly, never sleeps and costs nothing. The page
  shows exactly what the engine saved, with its build date and model names.
- **Positive:** the evidence rules on the page (quote for every stated field, "Not stated"
  for every unstated one, a rule id on every flag) are tested with pytest on the built HTML.
- **Negative:** visitors cannot paste their own posting on the public site. The page says
  so and points to the local app.
- **Negative:** two UIs now show triage results (Streamlit and the site). Both read the same
  `TriageView`, so a field added to the view must be added to both templates.
- ADR-001's "no frontend framework" stands. This ADR adds only build-time HTML generation.
