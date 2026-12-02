"""The web app's data keeps the evidence rules: positions come from the verifier's own
normalization, and a quote that is not in the text gets no highlight (ADR-012)."""

import json
from pathlib import Path

import pytest

from toutoule import demo, evalset, site
from toutoule.extract import normalize_text

RAW = evalset.EVAL_DIR / "raw"


@pytest.fixture(scope="module")
def exported(tmp_path_factory: pytest.TempPathFactory) -> dict:
    path = site.export(tmp_path_factory.mktemp("web"))
    return json.loads(path.read_text(encoding="utf-8"))


def test_posting_text_matches_the_verifier_position_for_position() -> None:
    for case in demo.list_cases():
        raw = (RAW / f"{case.id}.txt").read_text(encoding="utf-8")
        assert site.posting_text(raw).replace("\n", " ") == normalize_text(raw)


def test_every_case_is_exported_with_its_posting(exported: dict) -> None:
    ids = [case["id"] for case in exported["cases"]]
    assert sorted(ids) == sorted(c.id for c in demo.list_cases())
    assert ids[0] == site.ORDER[0]
    if site.ORDER[1] in ids:  # the Chinese case, once built, is second
        assert ids[1] == site.ORDER[1]
    assert all(case["resume_language"] in ("en", "zh") for case in exported["cases"])
    assert set(exported["rules"]) == {"R1", "R2", "R3", "R4", "R5", "R6"}
    assert all(case["source"] for case in exported["cases"])


def test_stated_fields_point_at_their_quote_and_unstated_ones_at_nothing(exported: dict) -> None:
    for case in exported["cases"]:
        flat = case["source"].replace("\n", " ")
        for field in [*case["view"]["critical"], *case["view"]["other"]]:
            if not field["stated"]:
                assert field["span"] is None
                continue
            start, end = field["span"]
            assert flat[start:end] == normalize_text(field["evidence"])


def test_flags_point_at_their_evidence(exported: dict) -> None:
    for case in exported["cases"]:
        flat = case["source"].replace("\n", " ")
        for flag in case["view"]["flags"]:
            start, end = flag["span"]
            assert flat[start:end] == normalize_text(flag["evidence"])


def test_a_quote_not_in_the_text_gets_no_span() -> None:
    text = site.posting_text("Deadline: 1 March\nWe sponsor visas.")
    assert site.find_span(text, "Deadline: 1 March We sponsor") == (0, 28)
    assert site.find_span(text, "We do not sponsor visas.") is None
    assert site.find_span(text, None) is None
    assert site.find_span(text, "   ") is None


def test_an_empty_demo_folder_fails_loudly(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(demo, "DEMO_DIR", tmp_path / "empty")
    with pytest.raises(ValueError, match="no demo cases"):
        site.export(tmp_path / "out")


def test_a_missing_posting_fails_loudly(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="no posting text"):
        site.export(tmp_path / "out", raw_dir=tmp_path / "nowhere")
