"""Export the saved demo cases for the web app (D-017, ADR-012).

The app in web/ only displays. Everything it shows about evidence comes from here: the
posting text, and where each verified quote sits in it, found with the same normalization
that verified the quote (extract.normalize_text). Runs at build time; makes no model call.

    uv run python -m toutoule.site --out web/public
"""

import argparse
import json
from pathlib import Path
from typing import Any

from toutoule import config, demo, evalset, redflags
from toutoule.extract import normalize_text

Span = tuple[int, int] | None

# Cases named here come first, in this order (the Chinese case second, D-017); any other
# saved case follows in file order.
ORDER = ("cnc-01", "cnp-11")


def posting_text(raw: str) -> str:
    """The posting as the app shows it: each line normalized, blank lines dropped.

    Lines are joined with "\\n", one character, so the text read with every "\\n" as a space
    is exactly what normalize_text makes of the whole posting, position for position.
    """
    lines = (normalize_text(line) for line in raw.splitlines())
    return "\n".join(line for line in lines if line)


def find_span(text: str, quote: str | None) -> Span:
    """Start and end of a quote in the posting text, or None when it is not there.

    None is a real answer: the app then shows no highlight, never a guessed one.
    """
    if not quote:
        return None
    needle = normalize_text(quote)
    start = text.replace("\n", " ").find(needle)
    return None if start < 0 or not needle else (start, start + len(needle))


def case_payload(record: demo.DemoRecord, raw: str) -> dict[str, Any]:
    text = posting_text(raw)
    view = record.view.model_dump(mode="json")
    for field in [*view["critical"], *view["other"]]:
        field["span"] = find_span(text, field["evidence"]) if field["stated"] else None
    for flag in view["flags"]:
        flag["span"] = find_span(text, flag["evidence"])
    for item in view["scores"]:
        for pair in item["verified_pairs"]:
            pair["span"] = find_span(text, pair["requirement"])
    return {
        "id": record.case.id,
        "market": record.case.market,
        "built_on": record.built_on.isoformat(),
        "extraction_model": record.extraction_model,
        "score_model": record.score_model,
        "resume_language": record.resume_language,
        "source": text,
        "view": view,
    }


def export(out: Path, raw_dir: Path = evalset.EVAL_DIR / "raw") -> Path:
    """Write cases.json into out and return its path."""
    records = sorted(
        demo.list_records(),
        key=lambda r: ORDER.index(r.case.id) if r.case.id in ORDER else len(ORDER),
    )
    if not records:
        raise ValueError(f"no demo cases in {demo.DEMO_DIR}; the app would be empty")
    cases = []
    for record in records:
        raw_path = raw_dir / f"{record.case.id}.txt"
        if not raw_path.is_file():
            raise ValueError(f"no posting text for demo case {record.case.id}: {raw_path}")
        cases.append(case_payload(record, raw_path.read_text(encoding="utf-8")))
    payload = {
        "cases": cases,
        "weights": config.SCORE_WEIGHTS,
        "rules": redflags.RULE_DESCRIPTIONS,
    }
    out.mkdir(parents=True, exist_ok=True)
    path = out / "cases.json"
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return path


def main() -> None:
    parser = argparse.ArgumentParser(description="Export the demo cases for the web app.")
    parser.add_argument("--out", type=Path, default=Path("web/public"))
    path = export(parser.parse_args().out)
    print(f"Wrote {path}")


if __name__ == "__main__":
    main()
