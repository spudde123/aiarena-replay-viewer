import hashlib
import shutil
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

import pytest
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer import server
from sc2_remote_viewer.session import Session


class Assets(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.urls = {}
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in {"src", "href"} or not value:
                continue
            url = urlsplit(value)
            if url.path.endswith((".js", ".css")):
                self.urls[Path(url.path).name] = value


@pytest.mark.parametrize("page", ["/", "/watch", "/index.html", "/lobby.html"])
async def test_pages_version_all_script_stylesheet_urls_and_revalidate_html(page):
    async with TestClient(TestServer(server.create_app(Session()))) as client:
        response = await client.get(page)
        assert response.headers["Cache-Control"] == "no-cache"
        assets = Assets(await response.text()).urls
        assert "style.css" in assets
        assert "lobby.js" in assets or "tactical.bundle.js" in assets
        again = Assets(await (await client.get(page)).text()).urls
        assert assets == again
        for name, url in assets.items():
            expected = hashlib.sha256((server.STATIC / name).read_bytes()).hexdigest()[
                :16
            ]
            assert parse_qs(urlsplit(url).query) == {"v": [expected]}
            asset = await client.get(url)
            assert asset.status == 200
            assert asset.headers["Cache-Control"] == "no-cache"
            assert await asset.read() == (server.STATIC / name).read_bytes()


async def test_content_changes_update_only_that_assets_url_without_server_restart(
    tmp_path, monkeypatch
):
    shutil.copytree(server.STATIC, tmp_path / "static")
    monkeypatch.setattr(server, "STATIC", tmp_path / "static")
    async with TestClient(TestServer(server.create_app(Session()))) as client:
        before = Assets(await (await client.get("/")).text()).urls
        css = server.STATIC / "style.css"
        css.write_text(css.read_text() + "\n/* new deployment */\n")
        after = Assets(await (await client.get("/")).text()).urls
        assert before["style.css"] != after["style.css"]
        for name in before.keys() - {"style.css"}:
            assert before[name] == after[name]
        response = await client.get(after["style.css"])
        assert (await response.text()).endswith("/* new deployment */\n")


async def test_unchanged_assets_revalidate_using_etags_and_unversioned_urls_are_not_fresh_cached():
    async with TestClient(TestServer(server.create_app(Session()))) as client:
        response = await client.get("/style.css")
        assert response.headers["Cache-Control"] == "no-cache"
        etag = response.headers["ETag"]
        await response.read()
        unchanged = await client.get("/style.css", headers={"If-None-Match": etag})
        assert unchanged.status == 304
        assert unchanged.headers["Cache-Control"] == "no-cache"
        assert await unchanged.read() == b""


def test_asset_versions_depend_on_content_and_do_not_rewrite_api_links(
    tmp_path, monkeypatch
):
    monkeypatch.setattr(server, "STATIC", tmp_path)
    asset = tmp_path / "app.js"
    asset.write_text("first")
    html = '<script src="/app.js"></script><a href="/lobby/status">Status</a><a href="/watch?match=42">Watch</a>'
    before = server.version_assets(html)
    # Same byte count, different content must still create a new revision.
    asset.write_text("other")
    import os

    info = asset.stat()
    os.utime(asset, ns=(info.st_atime_ns, info.st_mtime_ns + 1_000_000))
    after = server.version_assets(html)
    assert before != after
    assert hashlib.sha256(b"other").hexdigest()[:16] in after
    assert 'href="/lobby/status"' in after
    assert 'href="/watch?match=42"' in after
