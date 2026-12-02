# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions
follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- **OpenRouter as a second way to pay for the same models (D-018):** with
  `OPENROUTER_API_KEY` set, every model call goes through OpenRouter's Anthropic-format
  endpoint to the same Claude models, served by Anthropic itself, with structured output
  unchanged. Records keep Claude's own model ids, so caches, eval runs and demo records stay
  comparable. One client builder (`toutoule.llm.build_client`) now serves the CLI, the app and
  the demo builder. A model router (OpenRouter's Jev Router) was considered and rejected
  because it would make eval runs impossible to attribute.
- **Chinese demo case (cnp-11, Alibaba AI产品经理-智能体):** scored against Chinese translations
  of the fictional sample résumés, and shown second in the web app. The first run through
  OpenRouter: four calls (one extraction, three scores), every stated field's quote found in
  the posting, one SCARCE flag (R4, application cap).

### Changed
- **Web app motion and icons return (D-019, F6b):** the evidence-first layout keeps its
  structure and gets its character back. Each region is labelled with its step, an icon and
  whose part it is (input, output, your call); the input region is drawn as a dashed outline.
  Panels carry icon tiles; the headline's "quoted from the posting" is swept in with the same
  lime highlighter the posting uses; the page enters in a short stagger; numbers count up; fit
  bars and fact segments grow; tabs and toggles slide on springs; Approve pops a check. Motion
  stays on transform and opacity, and reduced motion turns it off.
- **Web app leads with the evidence (D-019, F6):** the extracted fields now sit beside the
  posting, with each answer highlighted where it was quoted, on the first screen; the rule
  flags come first, as the eligibility answer; fit by résumé version moves to the side column
  as one row per version. The dashboard kit is gone: a plain top bar replaces the black icon
  rail, one page surface replaces the floating frame, there are no stat cards, icon coins or
  counting dots, lime marks only the highlights, the selected field and Approve, and motion
  only reports a change of state. Screenshots before and after: `docs/img/d019/`.
- **Web app accessibility and copy (D-019, F5):** the keyboard focus ring now shows on the
  dark sidebar, flag card and phone step bar; grey text reaches 4.5:1 and control edges 3:1;
  bars and meters animate with transforms, not height and width; every colour comes from a
  token. The headline says what the page shows ("Every answer, quoted from the posting"). A
  pasted sample now loads its saved run at once instead of ticking off checks that were not
  running. The Input/Output tags, per-step hint lines, middle-dot labels and the decision toast
  are gone.
- **Interactive web app replaces the static showcase (D-017, ADR-012):** a React + Vite app in
  `web/`, deployed to the same GitHub Pages address. Three steps (choose a posting, read the
  result, decide), each labelled as input, output or your call; tap a field to jump to its
  verified quote in the posting; English and Chinese; a first-visit guide (driver.js);
  animation with `motion`. It shows saved runs and never calls a model.
- **Phones:** below 760 px the three steps also sit in a bottom bar that jumps to each step
  and marks the one on screen; the posting text stays pinned above the field list, so a
  tapped field always shows its sentence; output cards are half as tall; "New posting" opens
  as a bottom sheet; tap targets are at least 44 px where they matter. Checked at 360 and
  390 px wide with no sideways scrolling.
- `toutoule.site` now exports `cases.json` with the posting text and the position of every
  verified quote, found with the verifier's own normalization; Jinja2 is no longer used.
- CI runs the web app's Vitest suite and build.

### Added
- **Phase F — Static showcase (D-016, ADR-010):** `toutoule.site` renders the saved demo
  cases to plain HTML with Jinja2 templates in `web/`, and `.github/workflows/pages.yml`
  publishes it to GitHub Pages on every push to `main`. No JavaScript and no model call.
  Tests check the built pages: every stated field shows its verified quote, every unstated
  field shows "Not stated", every flag names its rule, and posting text is escaped.
- `demo.list_records()` returns saved cases with their build date and model names.

### Changed
- **Re-baseline (D-016):** Phase F now, then Phase B (B1, B2 first), then C1 and C2a–c.
  Phases D and E are cut; Phase G (optional live backend) is planned in
  `docs/07_ROADMAP_V2.md` §3a.
- Jinja2 is a declared dependency; CI builds the site on every pull request.
- README points to the showcase first and the Streamlit app second.

## [0.1.2] - 2026-10-27

Phase A — Packaging (Roadmap v2, D-014). The first release built by two agent windows in
parallel: the Codex lane wrote the demo engine (#42), the Claude lane the page and docs.

### Added
- **Task A4 — Examples that need no API call (#42, #43):** three saved triage results on the
  sample profile in `data/demo/`, read by `demo.list_cases()` and `demo.load()` without a
  model client or a database, and rebuilt by `scripts/build_demo.py`. The Triage page offers
  them in a "Try a sample posting, no API call" picker, open when the page is empty or right
  after the model fails (`anthropic.APIError`: spent budget, revoked key, no network). An
  example is labelled as precomputed and offers no decision; an unreadable example file
  leaves the page working.
- **Task A3 — README first screen (#44):** badges, a one-line claim, a Chinese summary, a
  light/dark chart of critical hallucinations by error type, a demo GIF, a reading path, a
  pipeline diagram and a "How this compares" section.
- **Task A5 — M1 retrospective (#45):** `docs/retro/2026-10-M1.md`. It records that the
  PRD's 15–20 min per posting was never checked against the measured 5 min median.

### Changed
- **Roadmap v2 (D-014, #39):** Phases 2–3 of the execution plan are superseded by
  `docs/07_ROADMAP_V2.md`: Phases A–E at ~5 h/week, one issue per task (#40–#75), and
  path-based lanes so a Claude Code window and a Codex window work in parallel.
- **Tasks A1, A2 (#40, #41):** tags and GitHub Releases for v0.1.0 and v0.1.1; the package
  version follows the release; the repository has a description, topics and a homepage.

## [0.1.1] - 2026-10-11

Checkpoint D′: demo UI polish (Task 1.13, D-013). No change to `src/toutoule/` logic.

### Added
- **Task 1.13a — Theme and evidence cards (#31):** an "evidence ledger" Streamlit theme;
  every stated critical field shows its verbatim quote beside its value, and unstated fields
  show "Not stated". Summary strip, flag banners named after the rule that raised them,
  tabs, and a decision card.
- **Task 1.13b — Pages (#32):** a page menu with Triage, History and How it works. How it
  works is copied from the README, so the page cannot claim more than the README does. The
  posting link under a job's title is a button for http(s) addresses only; anything else,
  such as `javascript:`, is shown as plain text.
- Cards use native Streamlit elements so AppTest can read them; external text rendered as
  HTML is escaped first.

The Source tab with highlighted quotes (#33, the stretch part) moved to Roadmap v2 Phase C.

## [0.1.0] - 2026-10-07

M1: core engine. Closed with the critical-hallucination and match-score targets not met;
the decision and the measured results are in D-012 and the README.

### M1 summary
- **Task 1.1 — Project scaffolding:** uv project, package layout, settings from `.env`, CI running ruff and pytest.
- **Task 1.2 — Data model:** SQLAlchemy tables on SQLite with portable types, and a repeat-safe `init_db()`.
- **Task 1.3 — Pydantic schemas:** every field says whether it was stated and quotes its evidence.
- **Task 1.4 — Extraction with evidence verification:** quotes not found in the posting are downgraded and logged.
- **Task 1.5 — Red-flag rules:** six deterministic rules; a field that isn't stated never excludes a job.
- **Task 1.6 — Eval set:** 50 real job descriptions with model-drafted, owner-reviewed labels (D-008).
- **Task 1.7 — Eval harness and baseline:** the pipeline and a plain-prompt baseline scored on the same 50 postings.
- **Task 1.8 — Iteration:** four logged versions; shipped v4 at 6 / 249 (derived) and 8 / 249 (fresh) critical hallucination against the baseline's 20 / 249.
- **Task 1.9 — Match scoring:** 3 / 20 within ±10 of the owner's scores against a constant-guess floor of 10 / 20; no adjustment made.
- **Task 1.11 — Streamlit app:** paste, evidence, flags, scores, and approve/reject with a structured reason.
- **Task 1.12 — Tracker export:** approved jobs appended to a copy of the owner's 18-column tracker, format preserved.

Task 1.10 (rewrite suggestions) moved after M1 under D-007; ADR-007 records the design.
ADRs 001, 003, 004 and 007 are written.

### Added
- **Task 1.12 — Tracker export (#13):** `export` appends approved jobs to a copy of the owner's 18-column tracker, preserving header text, column order, styling, widths, freeze panes, dropdowns and conditional formatting; the file it reads is never written to. The match score goes to Candidate Fit and Priority Score is always blank (D-010, D-011). Refuses before writing anything if the header row is not the owner's, if a named job is not approved, or if a job has no extraction or score. A job already in the tracker is skipped.
- **Task 1.11 — Streamlit app (#12):** paste a job description and get extraction with verbatim quotes, the red-flag rules, a score against each résumé version, and an approve/reject decision with one of five structured reject reasons. The rules live in `triage.py`, not in the page: a rejection without a reason, an approval carrying one, and an approval past a HARD flag without explicit confirmation are each refused in code. Scores are shown only for the profile in use, so the real résumés' words never appear under the sample label.
- **Task 1.9 — Match scoring (#10):** 0–100 score against three résumé versions with 3 verified evidence pairs, 2 gaps and a recommended version; the model rates three dimensions and code computes the total. Calibration against the owner's 20 hand scores returned 3 / 20 within ±10 against a constant-guess floor of 10 / 20; no adjustment was made, because the two scales measure different things — see [`docs/eval/scoring.md`](docs/eval/scoring.md) and D-010.

## [0.0.4] - 2026-10-02

Checkpoint C: evaluation harness and tuned extraction.

### Added
- **Task 1.6 — Build the eval set (#7):** 50 real job descriptions with hand-checked labels, each `stated: true` critical field carrying a verbatim quote; drafted by a model from another family and owner-reviewed, with the method and its risk recorded as D-008.
- **Task 1.7 — Eval harness and baseline run (#8):** `eval` scores both the pipeline and a plain-prompt baseline on the same 50 postings, reporting the three extraction tiers per run with every disagreement listed; adjudications and equivalences keep a verdict applying to later runs until the system's answer changes.
- **Task 1.8 — Iteration to target (#9):** four logged versions with hypotheses written before each run. Shipped v4 — `extract_v3` plus a code check that every `materials_required` item be named by its own quote — at 6–8 / 249 critical hallucination and 5–6 / 67 missed across two runs, against the plain-prompt baseline's 20 / 249. Four of the five targets are not met and are reported as results under D-009's stopping rule, not iterated away.

Correction (2026-10-07): labels were model-drafted and owner-reviewed, not hand-checked (D-008); v4 was an early stop recorded as a D-009 amendment, before any stop condition fired.

## [0.0.3] - 2026-09-30

Checkpoint B: extraction pipeline with evidence verification.

### Added
- **Task 1.3 — Pydantic schemas (#4):** the extraction contract, where every field says whether it was stated and quotes its evidence.
- **Task 1.4 — Extraction with evidence verification (#5):** a structured-output call with one retry; quotes not found in the posting are downgraded and logged to `extraction_violations`.
- **Task 1.5 — Red-flag rules (#6):** deterministic rules R1–R6 in `redflags.py`, where `stated: false` never excludes a job; owner profile settings; ADR-004.

## [0.0.2] - 2026-09-29

Project skeleton and data model (Checkpoint A).

### Added
- **Task 1.1 — Project scaffolding (#2):** uv project on Python 3.12, package layout per
  tech spec §2, settings loaded from `.env` with one-line errors, `check-config` command,
  CI running ruff and pytest, ADR-001 (stack minimalism).
- **Task 1.2 — Data model (#3):** SQLAlchemy models for the 11 tables in tech spec §7,
  using only portable types so the same models run on SQLite and Postgres. Timestamps are
  always UTC, and SQLite enforces foreign keys. `db.py` provides the engine, the session
  factory and a repeat-safe `init_db()`. New `init-db` command.
