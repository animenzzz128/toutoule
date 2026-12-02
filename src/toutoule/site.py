"""The static showcase (D-016, ADR-010): saved demo cases rendered to plain HTML.

Runs at build time only, in CI and on a laptop, never on a request. It reads data/demo
through demo.list_records(), so the validation that guards the Streamlit examples guards
the site too, and it makes no model call.

    uv run python -m toutoule.site --out _site
"""

import argparse
import shutil
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined

from toutoule import config, demo, redflags, triage

WEB_DIR = Path(__file__).parents[2] / "web"
SEVERITIES = ("HARD", "SCARCE", "URGENT")


def field_label(name: str) -> str:
    """'graduation_window' -> 'Graduation window'. Field names are ours, not the posting's."""
    return name.replace("_", " ").capitalize()


def safe_url(url: str) -> str | None:
    """A posting URL as a link target, or None. Only web addresses become links, so a
    pasted "javascript:" URL can never run code on click; the page shows it as text."""
    return url if url.startswith(("https://", "http://")) else None


def summary(view: triage.TriageView) -> dict[str, str]:
    """The three counts at the top of a case: the same ones the Streamlit page shows."""
    stated = sum(item.stated for item in view.critical)
    flags = [
        f"{count} {name}"
        for name in SEVERITIES
        if (count := sum(flag.severity == name for flag in view.flags))
    ]
    best = max((item.score for item in view.scores), default=None)
    return {
        "stated": f"{stated} of {len(view.critical)}",
        "flags": ", ".join(flags) or "none",
        "fit": "not scored" if best is None else f"{best} / 100",
    }


def environment() -> Environment:
    """Jinja2 with autoescaping on: company, title, quotes and URLs come from postings, so
    every one is shown as text, never read as HTML. StrictUndefined turns a misspelt
    template variable into an error at build time instead of a silent blank."""
    env = Environment(
        loader=FileSystemLoader(WEB_DIR / "templates"),
        autoescape=True,
        undefined=StrictUndefined,
        trim_blocks=True,
        lstrip_blocks=True,
    )
    env.filters["label"] = field_label
    env.globals.update(
        rules=redflags.RULE_DESCRIPTIONS,
        weights=config.SCORE_WEIGHTS,
        safe_url=safe_url,
        summary=summary,
    )
    return env


def build(out: Path) -> list[Path]:
    """Write the home page, one page per case and the stylesheet into out.

    Files from an earlier build are overwritten, not removed; CI always builds into a
    fresh directory.
    """
    records = demo.list_records()
    if not records:
        raise ValueError(f"no demo cases in {demo.DEMO_DIR}; the site would be empty")
    env = environment()
    (out / "cases").mkdir(parents=True, exist_ok=True)
    shutil.copytree(WEB_DIR / "static", out / "static", dirs_exist_ok=True)
    (out / ".nojekyll").write_text("", encoding="utf-8")  # serve files as they are

    pages = {out / "index.html": env.get_template("index.html").render(records=records, root="")}
    case_page = env.get_template("case.html")
    for record in records:
        pages[out / "cases" / f"{record.case.id}.html"] = case_page.render(
            record=record, root="../"
        )
    for path, html in pages.items():
        path.write_text(html, encoding="utf-8")
    return list(pages)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the static showcase.")
    parser.add_argument("--out", type=Path, default=Path("_site"))
    out = parser.parse_args().out
    pages = build(out)
    print(f"Wrote {len(pages)} pages to {out}")


if __name__ == "__main__":
    main()
