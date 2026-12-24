import re
from html.parser import HTMLParser
from pathlib import Path

STATIC = Path(__file__).parents[1] / "src/sc2_remote_viewer/static"
FRONTEND_UI = Path(__file__).parents[1] / "frontend/ui"


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.elements = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))


def test_lobby_hooks_and_safe_form():
    html = (STATIC / "lobby.html").read_text()
    page = Page(html)
    ids = [attrs["id"] for _, attrs in page.elements if "id" in attrs]
    assert len(ids) == len(set(ids))
    form = next(attrs for tag, attrs in page.elements if tag == "form")
    assert form["method"] == "post" and form["action"] == "/lobby/queue"
    script = (FRONTEND_UI / "lobby.js").read_text()
    assert "innerHTML" not in script
    for selector in re.findall(r"""\$\('([^']+)'\)""", script):
        assert selector in ids


def test_unique_hooks_and_accessible_tabs():
    page = Page((STATIC / "index.html").read_text())
    ids = [attrs["id"] for _, attrs in page.elements if "id" in attrs]
    assert len(ids) == len(set(ids))
    tabs = [attrs for _, attrs in page.elements if attrs.get("role") == "tab"]
    panels = {
        attrs["id"]: attrs
        for _, attrs in page.elements
        if attrs.get("role") == "tabpanel"
    }
    assert len(tabs) == len(panels) == 6
    assert sum(tab["aria-selected"] == "true" for tab in tabs) == 1
    for tab in tabs:
        panel = panels[tab["aria-controls"]]
        assert panel["aria-labelledby"] == tab["id"]
        assert ("hidden" in panel) == (tab["aria-selected"] == "false")
    for filename in ("app.js", "panels.js", "inspector.js"):
        source = (FRONTEND_UI / filename).read_text()
        for _, selector in re.findall(r"""\$\((['"])(.*?)\1\)""", source):
            if selector.startswith("#"):
                assert selector[1:] in ids, (filename, selector)
    for filename in ("panels.js", "inspector.js", "timeline.js", "clips.js", "app.js"):
        assert "innerHTML" not in (FRONTEND_UI / filename).read_text()
    assert any(
        tag == "input"
        and attrs.get("id") == "timeline-scrubber"
        and attrs.get("type") == "range"
        for tag, attrs in page.elements
    )
