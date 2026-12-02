"""The static showcase keeps the evidence rules the Streamlit page keeps (ADR-010)."""

import re
from pathlib import Path

import pytest
from markupsafe import escape

from toutoule import demo, site, triage


def field_html(page: str, name: str) -> str:
    """The <section> drawn for one field. Field sections never nest, so the first closing
    tag after the opening one ends it."""
    match = re.search(rf'<section class="field" id="field-{name}".*?</section>', page, re.S)
    assert match, f"no section for field {name}"
    return match.group(0)


@pytest.fixture(scope="module")
def built(tmp_path_factory: pytest.TempPathFactory) -> Path:
    out = tmp_path_factory.mktemp("site")
    site.build(out)
    return out


def test_builds_home_and_one_page_per_case_with_no_client(built: Path) -> None:
    cases = demo.list_cases()
    assert (built / "index.html").is_file()
    assert (built / "static" / "style.css").is_file()
    assert (built / ".nojekyll").is_file()
    home = (built / "index.html").read_text(encoding="utf-8")
    for case in cases:
        assert (built / "cases" / f"{case.id}.html").is_file()
        assert f'href="cases/{case.id}.html"' in home


@pytest.mark.parametrize("record", demo.list_records(), ids=lambda record: record.case.id)
def test_every_field_shows_its_quote_or_not_stated(built: Path, record: demo.DemoRecord) -> None:
    page = (built / "cases" / f"{record.case.id}.html").read_text(encoding="utf-8")
    for item in [*record.view.critical, *record.view.other]:
        section = field_html(page, item.name)
        if item.stated:
            assert item.evidence and escape(item.evidence) in section
            assert "Not stated" not in section
        else:
            assert "Not stated" in section
            assert "<blockquote" not in section  # never a quote for an absent field


@pytest.mark.parametrize("record", demo.list_records(), ids=lambda record: record.case.id)
def test_every_flag_names_the_rule_that_decided_it(built: Path, record: demo.DemoRecord) -> None:
    page = (built / "cases" / f"{record.case.id}.html").read_text(encoding="utf-8")
    for flag in record.view.flags:
        assert f"rule {flag.rule_id}." in page
        assert escape(site.environment().globals["rules"][flag.rule_id]) in page


def hostile(record: demo.DemoRecord, **changes: object) -> demo.DemoRecord:
    """A copy of a saved case with outside text replaced. model_copy skips validation,
    which is the point: the template must be safe even for text no validator vetted."""
    return record.model_copy(update={"view": record.view.model_copy(update=changes)})


def render_case(record: demo.DemoRecord) -> str:
    return site.environment().get_template("case.html").render(record=record, root="../")


def test_text_from_a_posting_is_escaped_never_read_as_html() -> None:
    record = demo.list_records()[0]
    script = "<script>alert(1)</script>"
    stated = triage.FieldView(name="deadline", value=script, stated=True, evidence=script)
    page = render_case(hostile(record, company=script, title=script, critical=[stated]))
    assert script not in page
    assert escape(script) in page


@pytest.mark.parametrize("url", ["javascript:alert(1)", "data:text/html,x", "ftp://x"])
def test_only_web_addresses_become_links(url: str) -> None:
    page = render_case(hostile(demo.list_records()[0], url=url))
    assert f'href="{escape(url)}"' not in page
    assert "Open the original posting" not in page
    assert escape(url) in page  # still shown, as text


def test_unverified_pairs_are_counted_never_shown() -> None:
    record = demo.list_records()[0]
    score = record.view.scores[0].model_copy(update={"unverified_pairs": 2})
    page = render_case(hostile(record, scores=[score]))
    assert "2 pair(s) hidden" in page


def test_an_empty_demo_folder_fails_loudly(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(demo, "DEMO_DIR", tmp_path / "empty")
    with pytest.raises(ValueError, match="no demo cases"):
        site.build(tmp_path / "out")


def test_safe_url() -> None:
    assert site.safe_url("https://example.com/job") == "https://example.com/job"
    assert site.safe_url("javascript:alert(1)") is None
