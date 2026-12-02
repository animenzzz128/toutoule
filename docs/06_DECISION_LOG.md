# 06 — Decision Log

A dated record of product decisions, including the ones that were reversed. Append new
entries at the bottom; never edit old ones. A decision log that only contains good calls is
not credible.

This file answers the interview questions "how did you choose what to build?", "what did you
decide not to build?" and "tell me about a time you changed your mind."

---

## D-001 · 2026-09-09 · Build an AI side project for AI PM applications

**Context.** Candidate's resume shows strategy and business-ops experience with no AI product
work. Every AI PM screen asks about a shipped AI product and its eval set.

**Decision.** Build a portfolio project that produces a real evaluation, a real failure mode,
and real usage — not a demo.

---

## D-002 · 2026-09-09 · First concept: cross-border seller ad-diagnostic agent

**Idea.** Sellers upload ad/product data; an LLM diagnoses unprofitable SKUs and inverted
creator deals.

**Killed.** Required synthetic data (no real users reachable quickly), and the evaluation
would only ever run against data the builder planted himself — an eval of one's own
assumptions.

---

## D-003 · 2026-09-22 · Pivot to 投投乐: job-description triage

**Why.** Real user (the owner), real data (live job descriptions), real stakes, daily use.
Key insight: extraction errors here have asymmetric cost — inventing a deadline or missing a
"no sponsorship" clause costs an opportunity; missing a skill costs nothing.

**Scope decisions made at this point** (each became an ADR):
- Rules, not the model, decide eligibility.
- Threshold-based digest, not a fixed "5 per day" quota.
- Rewrite suggestions generated only after human approval.
- No login automation or CAPTCHA bypass; such sources are manual paste.

---

## D-004 · 2026-09-28 · Project nearly cancelled: "a scheduled assistant task already does this"

**Challenge.** The owner observed that a general assistant with a scheduled prompt can already
produce a daily job summary by email. If so, the project fails the "real user need" test.

**Alternatives explored.** Two further concepts were evaluated and set aside:
- *Southeast Asia market-access compliance checker* (e.g. Indonesia's October 2026 mandatory
  halal certification). Strong need and clear eval story, but too far from the owner's daily
  life to validate with real users quickly.
- *Consumer concepts* — family anti-scam assistant for parents abroad, group bill-splitting,
  campus resale, document explainer. Promising, but each needs user research before a line
  of code, and the recruiting window is open now.

**Decision.** Continue 投投乐, with the product claim narrowed and made testable:

> The scheduled prompt is the baseline. 投投乐 must beat it on verifiability — fixed schema,
> evidence quotes mechanically checked against the source, a measured hallucination rate, and
> deterministic eligibility rules — or report honestly that it does not.

**Consequences.**
- PRD §1a added: explicit comparison against the scheduled-prompt baseline.
- Task 1.7 now scores a plain-prompt baseline on the same 50 JDs. The delta is the project's
  headline number.
- Features that only reproduce the baseline (discovery, email formatting) are built as
  cheaply as possible. Engineering time goes to verification and evaluation.

**Why this is the right call, stated plainly.** The convenience layer is commoditized; the
reliability layer is not. That is also the actual job of an AI PM on a production surface:
not "can the model do it" but "how do we know it did it correctly, every time, and what
happens when it doesn't."

---

## D-005 · 2026-09-29 · Fill the eval set's unassigned 10 slots

**Context.** `05_EVAL_SPEC.md` §3 targets 50 job descriptions, but the four primary segments
sum to 40 (15 + 10 + 10 + 5). The "no stated deadline" and "bilingual" segments overlap the
others, so 10 slots had no assigned segment.

**Options.** (a) Shrink the set to 40. (b) Leave the 10 unassigned and fill ad hoc.
(c) Assign them to the segments closest to the owner's real applications.

**Decision.** (c): +5 China platform / e-commerce (primary target market) and +5 US tech
(AI PM roles). New composition: China platform 20, China campus 10, US consulting/finance
10, US tech 10. The ≥5 no-deadline and ≥5 bilingual guarantees are unchanged.

**Consequences.** The eval weights the markets the owner is actually applying to. The set
still skews toward China platform, which is stated as a limit in `05_EVAL_SPEC.md` §7.

---

## D-006 · 2026-09-29 · Report the scoring tier at Task 1.9, not 1.7

**Context.** Task 1.7's acceptance asks for "all four tiers" for both systems, but the fourth
tier (match-score agreement) depends on match scoring, which is built in Task 1.9.

**Decision.** Task 1.7 reports the three extraction tiers (critical, important, reference)
for both the plain-prompt baseline and the pipeline. The scoring tier is reported when
Task 1.9 lands, and the README shows all four at M1.

**Consequences.** Task 1.7 acceptance amended. No change to targets or to what M1 claims.

---

## D-007 · 2026-09-29 · Pull the M1 target forward to 2026-10-04

**Context.** The ByteDance TikTok Shop AI PM window opens 2026-10-06. The owner wants M1
done, and the resume bullet written from real numbers, before that window opens.

**Options.** (a) Keep 10-08 and apply late in the window. (b) Target 10-04 with a
pre-agreed cut and keep 10-08 as the fallback.

**Decision.** (b). M1 target 2026-10-04. Pre-agreed first cut: Task 1.10 (rewrite
suggestions, P1) moves to after M1 if the schedule slips; ADR-007 is still written. The
evaluation chain (1.4, 1.6, 1.7, 1.8) is never cut. If M1 is not done by 10-04, the
original 10-08 date is the fallback, and the application goes in no later than 10-11.

**Consequences.** ~40 hours in 6 days, about 6–7 hours a day. Any task over 2× its
estimate triggers a re-plan, not longer nights.

---

## D-008 · 2026-10-01 · Model-drafted labels for the eval set

**Context.** `05_EVAL_SPEC.md` §3 assumes hand labeling (6–8 min per posting). To meet the
M1 target, the owner had a model from a different family than the extractor (GPT 6 Sol,
vs. Claude Haiku) draft labels from the raw text, following the conventions in
`data/eval/README.md`.

**Risk.** A drafting model shares the extractor's failure modes (inferring years, reading
work-authorization lines as sponsorship policy). Its errors, if accepted, would be scored
as correct and understate the critical-field hallucination rate, the project's headline
metric.

**Decision.** Model drafting with these guardrails:
1. Blind check: the owner hand-labeled 5 cases (one per segment plus one Chinese posting)
   before seeing model output. Agreement was 22/25 critical fields; all 3 disagreements
   were owner errors. The stop threshold (3+ disagreements) counts disagreements where the
   model was wrong; this was clarified after the check (0 model errors, 3 owner errors).
2. A drafting model from a different family than the extractor.
3. Ambiguous fields resolved by written conventions (13 flagged → 5 remain; 12 fields
   changed).
4. The planned field-by-field verification of every critical field was not done; the
   owner's review of the 45 drafted cases was a quick read-through with no further
   changes. In its place, Task 1.7 checks every extractor/label disagreement on a critical
   field against the raw text before counting it, and any label errors found are fixed and
   reported.

Priority Scores (`human_scores.csv`) are the owner's alone.

---

## D-009 · 2026-10-01 · Task 1.8 stopping rule

**Context.** Task 1.8's acceptance asks for all four extraction targets (critical
hallucination 0%, critical accuracy ≥95%, important accuracy ≥90%, reference recall ≥80%)
plus at least 3 logged iterations. The v1 pipeline (run 2026-10-01T1940) is far from all
four. The M1 target is 2026-10-04 and the ByteDance application window opens 2026-10-06.
Iterating until every target is met has no bounded cost.

**Options.** (a) Iterate until all targets are met. (b) Iterate under a stopping rule
decided before the first new run, and report unmet targets as results.

**Decision.** (b). Task 1.8 stops at the first of: all four targets met; 5 logged
versions after v1 (v2–v6); two consecutive versions that don't improve critical
hallucination; or end of day 2026-10-03. At least 3 versions are run regardless. The
shipped prompt is the version with the lowest critical hallucination whose critical
false-negative rate is ≤10%; if none qualifies, the lowest hallucination overall, with
the FN rate stated next to it. The shipped version is re-run once to check that its
numbers are stable. Changes are limited to general field definitions and rules: no eval
text, company names or dates go into prompts, and few-shot examples are written fresh,
not taken from the eval set.

**Consequences.** Task 1.8 acceptance becomes "≥3 logged versions with deltas, each
target reported as met or not met". Unmet targets are listed in the README as known
limits. Checkpoint C (v0.0.4) is tagged when the stopping rule fires. There is no
held-out set, so tuning on the eval set can overstate performance on new postings; the
README says so.

**Amendment (2026-10-02).** Stopped after v4, before any stop condition fired.
v4 (extract_v3 + materials support check) reached 6/249 critical hallucination with
FN 5/67. The remaining errors (3 misfiled graduation windows, 3 fabricated values)
suggested a further prompt change would move 1–2 fields, within observed run-to-run
noise, while M1 (Tasks 1.9, 1.11, 1.12) is due 2026-10-04. v4 ships under the ship
rule and is re-run once for stability as planned.

---

## D-010 · 2026-10-02 · Match scoring design and calibration rule

**Context.** Task 1.9 needs a 0–100 match score with 3 evidence pairs, 2 gaps and a
recommended resume version, calibrated against the owner's own scores. The plan named 13
tracker Priority Scores; on inspection (2026-10-02) the tracker holds 32 scores, all
assigned by an AI during an earlier job search, for postings outside this project. They are
not a human baseline and are not used. The owner's real scores are the 20 given by hand
during Task 1.6, before any system scoring. The target is ≥70% within ±10, or a written
analysis. Weights can be recomputed offline, so without a rule decided in advance it is
easy to tune until 20 points agree.

**Decision.**
1. *Scoring.* One model call per (posting, resume version). The model rates three
   dimensions, each 0–10 with a one-line reason: domain fit, skills overlap,
   seniority fit (level and experience, not visa or graduation rules). The model never
   outputs the total. Code computes total = round(10 × Σ wᵢ·sᵢ / Σ wᵢ) with weights from
   config (domain 40, skills 35, seniority 25, per tech spec §5).
2. *Recommended version.* Code picks the version with the highest total (ties by the order
   ai_product, strategy_bizops, consulting). The posting's score is that version's score.
3. *Evidence.* Each evidence pair quotes the posting and the resume verbatim; code checks
   both sides with the same normalization as the extraction verifier. Pairs that fail are
   dropped from what is shown and counted. Gaps (exactly 2) are free text.
4. *Inputs.* The scorer reads the raw posting text and one resume, not the Extraction
   (tech spec §5 amended): evidence must quote the posting, and one dependency fewer.
5. *Eligibility.* The score never excludes a job. HARD red flags stay separate (rules decide
   eligibility).
6. *Model.* SCORE_MODEL in config = claude-sonnet-5-5 (larger model for scoring, PRD
   risk table). No temperature is sent (the model rejects a non-default value) and
   thinking stays at the model default; both settings are recorded in each run's
   meta.json. Runs are therefore not bit-identical, which the optional repeat run
   measures.
7. *Calibration.* The 20 Task 1.6 hand scores (`data/eval/human_scores.csv`). Agreement =
   |system − human| ≤ 10, reported as N / D, with mean signed error (system − human).
   *Floor:* the report also shows the agreement of a constant guess (the median human
   score); the system is credited only with agreement above it. Plan acceptance amended:
   "13 tracker Priority Scores" becomes these 20 hand scores. No held-out set (owner's
   choice, to save time before the ByteDance window).
8. *Adjustment rule.* Human scores are never edited after system scores are seen, and no
   posting is dropped for disagreeing. After the first full run, at most **one** adjustment
   (weights offline, or a rubric change as score_v2 with a re-run), chosen by reading the
   20 disagreements, with its hypothesis committed before it is applied. Before and after
   are both reported, on the same 20, and the report says so. No grid
   search over weights. After that one adjustment, stop and report, whatever the number.
9. *Privacy.* Real resumes and any output that quotes them stay in `data/private/`. The repo
   gets redacted sample resumes, numbers, and per-case numbers for the eval postings only.

**Consequences.** One run of 3 × 20 calls, plus at most one re-run. Any gain from the
adjustment is measured on the postings it was chosen from, so it is an upper bound. The
AI-assigned tracker scores stay out of the repo and out of every metric; the tracker file is
kept only for Task 1.12's format.

2026-10-03: first run 3/20 vs floor 10/20; no adjustment made, see docs/eval/scoring.md.

## D-011 · 2026-10-06 · Tracker export mapping

**Context.** Task 1.12 writes into the owner's existing 18-column tracker. Which column
each stored field goes to is a product decision, not an implementation detail: the file is
his, and a value in the wrong column is worse than no value.

**Decision.**
1. *Nine columns are filled by the system*: Company, Title, Link, Geography, Deadline,
   Candidate Fit, Main Skills Required, Recommended Resume, Last Verified. Status is a
   constant. Notes is written only when a job has red flags.
2. *Fit is not priority.* The match score goes to **Candidate Fit**. **Priority Score stays
   blank**, always. D-010 measured the two as different scales (3 / 20 agreement); writing
   a fit number into a priority column would assert an equivalence the data denies.
3. *Status is translated, not copied.* `JobStatus` and the tracker's dropdown are different
   vocabularies. Every exported job gets **"To Apply"** — the tracker's words for "decided
   yes, not yet applied" — which is also a member of the column's own dropdown, asserted in
   a test that reads the list out of the file.
4. *Market is deferred.* The market is an argument to the red-flag rules and is never
   persisted, so at export time it is unrecoverable. The column is left blank; no schema
   change in M1. Listed under README known limits.
5. *Six columns are the owner's* and are always blank: Application Date, Interview Stage,
   Interviewer, Next Action, Urgency, Market. The flags go in Notes, so Urgency stays his.
6. *Approved only*, enforced in code. Decisions are append-only, so the latest one per job
   decides. A job named in `--jobs` that is not approved raises, as does one with no
   extraction or no score for the active profile — a blank fit column would be
   indistinguishable from a real one.
7. *Verbatim.* Deadline is written exactly as extracted, with no date parsing; an unstated
   field writes "Not stated", for all five critical and all five important fields.
   Last Verified is our own timestamp, converted to America/New_York before the date is
   taken.
8. *Never writes in place.* The export reads the owner's file and writes a new one.

**Consequences.** The fixture `tests/fixtures/tracker_template.xlsx` carries the owner's
header row, styling, widths, dropdowns and conditional formatting with fabricated data
rows, and the round-trip test compares against it. Two format notes from building it: new
rows copy the base row's font, border, alignment and number format but never its fill,
because the real tracker's first data row carries a one-off highlight that would otherwise
repeat forever; and the worksheet-level autoFilter was moved onto the table, because the
two covered the same range, which is invalid OOXML and made Excel offer to repair the
file. Nothing should restore it.

2026-10-06: the manual Excel check found the owner's own tracker carried a corrupt table
part — Excel repaired it with "Removed Feature: Table from /xl/tables/table1.xml"; the
data rows were intact. The exporter therefore handles a base file with or without a table,
growing the worksheet filter when there is none, and both shapes are tested.

---

## D-012 · 2026-10-06 · Close M1 with the critical-hallucination target not met

**Context.** The M1 checklist requires 0% critical-field hallucination on 50 cases
(`docs/04_EXECUTION_PLAN.md`, Milestone M1). The shipped pipeline (v4) measures 6/249
derived and 8/249 fresh (`docs/eval/iteration_log.md`) — not zero. The scoring tier also
missed its target: 3/20 within ±10 of the owner's hand scores, against a constant-guess
floor of 10/20 and a target of 14/20 (D-010, `docs/eval/scoring.md`).

**Options.**
(a) Keep iterating extraction and scoring before declaring M1 done.
(b) Close M1 on schedule and report both misses plainly, as the measured result rather
than a claim.

**Decision.** (b), for the reasons D-009's amendment of 2026-10-02 already gave when the
owner chose to stop at v4 early, before any of D-009's stop conditions had fired: the
remaining critical-field errors (3 misfiled graduation windows, 3 fabricated values,
mostly `application_cap`) looked like run-to-run noise against the 2026-10-04 M1 target,
so another prompt iteration was expected to move 1–2 fields, not close the gap. For
scoring, D-010's own adjustment rule already permits at most one change and
`docs/eval/scoring.md` explains why zero was the right number of adjustments to make, not
a missed opportunity.

**Consequences.**
- The README and release notes show target vs. measured result for every tier (critical
  hallucination, critical accuracy, critical false negative — the one target met, 5/67
  derived and 6/67 fresh, against ≤10% — important accuracy, reference recall, scoring
  agreement), not a single pass/fail line.
- The M1 checklist box for "critical-field hallucination rate: 0% on 50 cases" stays
  unticked, with a pointer back to this entry and to `docs/eval/iteration_log.md`.
- The resume bullet and any public-facing claim about this project never states "0%
  hallucination" or "a calibrated score" — the measured numbers are 6–8/249 and 3/20,
  and that is what gets cited.
- Task 1.10 stays after M1 (D-007); `application_cap` is the first extraction change
  when extraction work resumes.

---

## D-013 · 2026-10-11 · Polish the demo UI on Streamlit before Phase 2

**Context.** M1 shipped a working but bare Streamlit page. The live demo is the first thing
an interviewer opens, and the page did not make the product's claim (verbatim evidence,
"Not stated" as a value, rule-decided flags) visible at a glance.

**Options.** (a) Leave the UI and start Phase 2. (b) Rebuild the frontend in a JS framework
(React/Next.js). (c) Restyle within Streamlit: theme, card layout, three pages; timeboxed.

**Decision.** (c), as Task 1.13, 6 hours, hard stop at 12. (b) was rejected: it contradicts
ADR-001, discards the AppTest suite that proves the UI rules, and would be redone for
Task 2.6's email links. The decision serves the "demonstrable in an interview" test
(`00_START_HERE.md` §0), not appearance for its own sake. Cards use native Streamlit
elements rather than HTML strings, because AppTest cannot read `st.html` and the evidence
rules must stay testable.

**Consequences.** Phase 2 starts about one working day later; M2's 2026-10-20 date is
unchanged and absorbs it. No new dependencies; ADR-001 stands. The README screenshots
added at M1 are retaken after this task.

---

## D-014 · 2026-10-27 · Re-plan after M1: portfolio first, two agent windows in parallel

**Context.** M1 closed on 2026-10-07 and Task 1.13 merged on 2026-10-11. M2 (due 2026-10-20)
never started. The recruiting window is still open, so interview preparation still comes first
(PRD §6), and the project gets about 5 hours a week. A review on 2026-10-27 found the published
numbers partly understated (English labels against correct Chinese answers) and entirely
in-sample, and the scoring miss pointing at a specification gap (priority ≠ fit), not a tuning
gap. A survey of 17 comparable projects found none that publishes an extraction error rate.

**Options.** (a) Resume the original Phase 2: automation first. (b) Re-plan around what an
interviewer checks: credible numbers, the fit/priority fix, a demo that always works, with
automation reduced to a lean version.

**Decision.** (b), as five phases in [`07_ROADMAP_V2.md`](07_ROADMAP_V2.md): A Packaging,
B Eval 2.0, C Fit vs Priority, D Lean Discovery, E Distribution & Pilot (optional).
1. *Cut from the original Phase 2:* Tier 2 career-page watching and HMAC one-click email links.
   Discovery is public ATS APIs only (Greenhouse, Lever, Ashby) plus manual paste.
2. *Never cut:* the multilingual re-scoring (B1) and the held-out set (B2).
3. *Two windows.* A Claude Code window and a Codex window work in parallel. Ownership is by
   path, so no file has two owners: Claude owns docs, `app/`, eval data and GitHub operations;
   Codex owns `src/toutoule/`, tests, prompts, scripts, CI and dependencies. Each window works in
   its own git worktree, and coordination happens in GitHub issues. Rules are in `AGENTS.md` and
   `CLAUDE.md`.
4. *GitHub.* Milestones M1–M3 are closed as superseded; Phase A–E milestones hold one issue per
   task (#39–#75; #11 and #33 re-scoped into Phase C).

**Consequences.** Phases 2–3 of `04_EXECUTION_PLAN.md` are superseded but kept as written. M2's
original exit criteria (5 days of digests, email approve/reject) are dropped. Codex PRs do not
edit docs, README or CHANGELOG; release notes are consolidated per phase on the Claude side.
Two windows add coordination cost; if the lane rules are broken more than once, fall back to one
window.

---

## D-016 · 2026-12-02 · Re-baseline after a five-week stall; move the public demo to a static GitHub Pages site

**Context.** Phase A shipped v0.1.2 on 2026-10-27. Phases B and C (21 issues) did not start;
Roadmap v2 planned Phase C to end 2026-12-01. The public demo runs on Streamlit Community
Cloud, whose free tier hibernates, so a first-time visitor can land on a wake-up screen, and
the owner judged the current page not good enough to show. A4 already made the demo work
without API calls by saving three precomputed cases.

**Options.** (a) Keep the plan and dates. (b) Re-baseline: a static showcase now, then B1 and
B2, with Phases D and E cut. (c) Rebuild the full app in a JS framework with a hosted backend.

**Decision.** (b), chosen by the owner on 2026-12-02.
1. *Phase F now:* a static showcase on GitHub Pages, rendered at build time from
   `data/demo/*.json` by `toutoule.site` and Jinja2 templates in `web/` (ADR-010). The public
   site makes no model call; Streamlit remains the local working tool. Timebox 6 h, hard
   stop 12 h.
2. *Then Phase B* restarts with B1 and B2 (never cut). Phase C keeps C1 and C2a–c only.
3. *Cut:* Phases D and E, per the roadmap's cut order.
4. *Phase G, optional and later:* a "try your own posting" button that calls a small Python
   backend holding the API key, with call and spend caps; the page falls back to the saved
   cases when it is down. The host is chosen in its own ADR (ADR-011) with prices re-checked
   that day.
5. *One window.* Work returns to one agent window until two PRs merge in a week (D-014's exit
   clause). This phase was built in one window across both lanes' paths.

(c) was rejected for the reasons in D-013 and ADR-001, and because a hosted backend brings
back the API-budget failure that A4 removed.

**Consequences.** ADR-010 amends ADR-001 to allow a build-time static site (not a frontend
framework). `web/**` joins the Claude lane; `src/toutoule/site.py` and its test the Codex
lane. Jinja2 becomes a declared dependency. The Streamlit Cloud deployment stays for a week
after Pages goes live, then is reviewed. B1 and B2 start a week later than they could have,
so the site shows the M1 numbers with their caveats until B1 lands.

---

## D-017 · 2026-12-02 · Replace the static showcase with an interactive React app

**Context.** The static showcase (D-016, ADR-010) went live on 2026-12-02. The owner reviewed
it the same day and rejected it: it reads as a document, not a product, with too much text,
no clear line between what a visitor puts in and what the system gives back, and nothing to
try. Two design prototypes followed; the owner approved the second (a three-step layout:
choose a posting, read the result, decide; bilingual; a guided first visit) and asked for it
in React.

**Options.** (a) Keep the static pages and restyle them. (b) Hand-written JavaScript on the
static pages. (c) A React app built with Vite and deployed to the same GitHub Pages address.

**Decision.** (c), recorded in ADR-012, which amends ADR-001.
1. The engine still owns the evidence: `toutoule.site` exports the saved cases as JSON, with
   each verified quote's position in the posting computed by the same normalization the
   verification uses. The app only displays it.
2. Open-source pieces where they save real work: `motion` for animation, `driver.js` for the
   first-visit guide, `lucide-react` for icons, self-hosted fonts.
3. The public app still makes no model call. Pasting a new posting replays a saved run for a
   sample and says plainly that live analysis is not connected (Phase G).
4. ADR-010's no-JavaScript rule is retired; its build-time export and its tests stay.

**Consequences.** The repository gains a Node toolchain under `web/` (package.json, lockfile,
Vitest), and CI runs it. The owner already uses React and Vite on his personal site, so the
learning cost is lower than ADR-001 assumed. Jinja2 is no longer needed. Phase B still follows.

---

## D-018 · 2026-12-02 · Call the same Claude models through OpenRouter; no model router

**Context.** The Anthropic key in `.env` started returning 401, which blocked the Chinese demo
case (cnp-11). The owner chose to pay through OpenRouter instead, and asked whether
OpenRouter's "Jev Router" (`typesafe/jev-router`) would be the best model for the project.

**Options.** (a) Jev Router: it picks a model and a reasoning effort for each request and is
billed at whichever model it picks; its own base model, Jev, returns decisions rather than
text. (b) Another model family through OpenRouter (DeepSeek, Qwen, GPT). (c) The same Claude
models, reached through OpenRouter's Anthropic-format endpoint.

**Decision.** (c).
1. (a) is rejected. A router can answer two runs of the eval with two different models, so a
   change in a metric could no longer be traced to one change (05_EVAL_SPEC: one change per
   version). It also takes over the cost rule in CLAUDE.md (small model for extraction, large
   for scoring), and OpenRouter's page for it does not say which model answered.
2. (b) is not ruled out but is not this change. OpenRouter's Anthropic-format endpoint
   serves Claude only, so another family needs a second client; and a model change of any kind
   is B5's question (D-015), answered by the eval, not by the price list.
3. With `OPENROUTER_API_KEY` set, `toutoule.llm.build_client` sends every call to
   `https://openrouter.ai/api` with the same request, including structured output. Code and
   records keep Claude's own model ids (`claude-haiku-4-5`); only the outgoing request uses
   OpenRouter's name (`anthropic/claude-haiku-4.5`), so the extraction cache, eval runs and
   demo records stay comparable with direct runs.
4. Every call is served by Anthropic itself (`provider.only = ["anthropic"]`,
   `require_parameters`): some other hosts of the same model on OpenRouter do not support
   structured output, and a run should not change host part-way.
5. Without `OPENROUTER_API_KEY` nothing changes: calls go straight to Anthropic.

**Consequences.** Token prices are Anthropic's; OpenRouter adds 5.5% when credits are bought.
Résumé text now also passes through OpenRouter on its way to Anthropic. The first run through
OpenRouter should match the last direct baseline before anything else changes. Noted for B5:
Claude Haiku 5.5 costs $0.10 / $0.50 per million tokens against $1 / $5 for the current
extraction model, Claude Haiku 4.5.

---

## D-019 · 2026-12-02 · Rework the web app to lead with the evidence and drop the template look

**Context.** The owner judged the React app (D-017) to read as AI-generated and asked for a
plan using the Hallmark design skill ([Nutlope/hallmark](https://github.com/Nutlope/hallmark)
v2.0.0, its `audit` checks, applied by hand). The audit found: the look is a common dashboard
kit (tinted ground, floating rounded frame, black icon rail, one lime accent, pills on
everything, three equal stat cards with icons in round coins); every block was labelled
several times (number, title, grey hint, an Input/Output tag); motion decorated rather than
reported state; the first screen led with stat cards instead of the quoted evidence. It also
found seven accessibility defects (an invisible focus ring on dark surfaces, grey text under
4.5:1, control edges under 3:1, animated height and width, a focus ring drawn as a border,
colour literals outside the tokens, no horizontal-overflow guard) and a sample replay that
animated "Check every quote in the text" while nothing ran.

**Options.** (a) Fix the defects and the copy only. (b) Also restyle colour, type, radius and
motion, keeping the layout. (c) Also recompose the screen around the posting and its
highlights.

**Decision.** (c), chosen by the owner on 2026-12-02, in two PRs (roadmap tasks F5 and F6).
1. F5 fixes the defects and the copy: the headline says what the page shows, the replay loads
   at once and says so, and the extra labels go.
2. F6 replaces the kit with a plain top bar and one page surface, keeps lime (the logo's
   colour) only for highlights, the selected field and the primary action, limits motion to
   state changes, and puts the extracted fields beside the highlighted posting on the first
   screen.
3. No new dependencies; `motion`, `driver.js` and `lucide-react` stay. ADR-012 stands.

**Consequences.** About 12 hours. The fit score becomes visually secondary, which matches
D-010 (it is not calibrated). The guided tour's copy is rewritten for the new layout.

**Amended 2026-12-02 (F6b, #91).** The owner reviewed the merged layout and judged it too
plain: keep the clearer structure, bring back motion, animation and icons. Point 2's
"motion only for state changes" is withdrawn: the page enters once, numbers count up, bars
grow, and icons head each panel and step. What stays from the audit: the layout, the
accessibility fixes, the honest copy, and motion limited to transform and opacity with a
reduced-motion fallback.

---

## Template for new entries

```markdown
## D-00X · YYYY-MM-DD · <one-line decision>

**Context.** What prompted this.
**Options.** What was considered.
**Decision.** What was chosen.
**Consequences.** What changes in the PRD, plan, or code. What we now accept as a cost.
```
