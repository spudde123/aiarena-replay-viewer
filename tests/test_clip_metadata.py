import gzip
from html.parser import HTMLParser

import pytest
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer.clips import ClipStore
from sc2_remote_viewer.server import create_app


class Metadata(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.tags = {}
        self.feed(page)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta":
            self.tags[attrs.get("property") or attrs.get("name")] = attrs.get("content")


def package(replay):
    return {
        "version": 1,
        "created_at": 1,
        "duration": 9.96,
        "frames": [
            {"game_loop": 11469, "state": {"replay": replay}},
            {"game_loop": 11692, "state": {"replay": replay}},
        ],
    }


def v2_package(replay):
    return {
        "version": 2,
        "created_at": 1,
        "duration": 9.96,
        "replay": replay,
        "chunk": {
            "frames": [
                {"game_loop": 11469},
                {"game_loop": 11692},
            ],
        },
    }


def test_v2_clip_sharing_metadata_matches_v1(tmp_path):
    replay = {
        "participants": [{"name": "Alpha"}, {"name": "Beta"}],
        "map_name": "Stargazers",
    }
    store = ClipStore(tmp_path)
    c1 = store.save(package(replay))
    c2 = store.save(v2_package(replay))
    assert store.sharing_metadata(c1["id"]) == store.sharing_metadata(c2["id"])


async def test_clip_metadata_is_server_rendered_escaped_and_clip_specific(tmp_path):
    clip = ClipStore(tmp_path).save(
        package(
            {
                "participants": [{"name": 'Alpha <"&>'}, {"name": "Beta"}],
                "map_name": 'Stargazers <"&>',
            }
        )
    )
    async with TestClient(
        TestServer(
            create_app(clip_dir=tmp_path, public_origin="https://replays.example")
        )
    ) as http:
        response = await http.get(clip["url"])
        page = await response.text()
        tags = Metadata(page).tags
        assert tags["og:title"] == 'Alpha <"&> vs Beta · 10s clip'
        assert tags["twitter:title"] == tags["og:title"]
        assert tags["og:description"] == 'Map: Stargazers <"&> · Game time: 08:32–08:41'
        assert tags["description"] == tags["og:description"]
        assert tags["twitter:description"] == tags["og:description"]
        assert tags["og:url"] == "https://replays.example" + clip["url"]
        assert "<title>Alpha &lt;&quot;&amp;&gt; vs Beta · 10s clip</title>" in page
        assert "<!-- public-sharing-url -->" not in page
        assert "created_at" not in page


async def test_clip_metadata_fallbacks_without_public_origin(tmp_path):
    clip = ClipStore(tmp_path).save(package(None))
    async with TestClient(TestServer(create_app(clip_dir=tmp_path))) as http:
        response = await http.get(clip["url"])
        page = await response.text()
        tags = Metadata(page).tags
        assert tags["og:title"] == "SC2 Replay · 10s clip"
        assert tags["og:description"].startswith("Map: Unknown map · Game time:")
        assert "og:url" not in tags
        assert "<!-- public-sharing-url -->" not in page


def test_new_clips_serve_metadata_without_decompressing(tmp_path, monkeypatch):
    store = ClipStore(tmp_path)
    clip = store.save(package(None))
    assert store.metadata_path(clip["id"]).is_file()

    def unexpected(*args, **kwargs):
        raise AssertionError("Metadata reads must not decompress the clip")

    monkeypatch.setattr(gzip, "open", unexpected)
    assert store.sharing_metadata(clip["id"])["title"] == "SC2 Replay · 10s clip"
    store.path(clip["id"]).unlink()
    with pytest.raises(FileNotFoundError):
        store.sharing_metadata(clip["id"])


async def test_startup_backfills_old_clips_and_page_reads_only_sidecar(
    tmp_path, monkeypatch
):
    store = ClipStore(tmp_path)
    clip = store.save(package(None))
    sidecar = store.metadata_path(clip["id"])
    sidecar.unlink()
    async with TestClient(TestServer(create_app(clip_dir=tmp_path))) as http:
        assert sidecar.exists()

        def unexpected(*args, **kwargs):
            raise AssertionError("Opening a clip page must not decompress the clip")

        monkeypatch.setattr(gzip, "open", unexpected)
        assert store.backfill_metadata() == 0
        for _ in range(2):
            response = await http.get(clip["url"])
            assert response.status == 200
            assert "10s clip" in await response.text()


def test_backfill_skips_unreadable_clips_and_lazy_generation_is_cached(
    tmp_path, caplog
):
    store = ClipStore(tmp_path)
    clip = store.save(package(None))
    store.metadata_path(clip["id"]).unlink()
    broken_id = "x" * 24
    store.path(broken_id).write_bytes(b"not gzip")
    assert store.backfill_metadata() == 1
    assert "Could not generate clip metadata" in caplog.text
    assert not store.metadata_path(broken_id).exists()
    sidecar = store.metadata_path(clip["id"])
    modified = sidecar.stat().st_mtime_ns
    assert store.backfill_metadata() == 0
    assert sidecar.stat().st_mtime_ns == modified
    sidecar.unlink()
    assert store.sharing_metadata(clip["id"])["title"] == "SC2 Replay · 10s clip"
    assert sidecar.exists()


async def test_corrupt_sidecar_regenerates_and_corrupt_clip_returns_503(tmp_path):
    store = ClipStore(tmp_path)
    clip = store.save(package(None))
    sidecar = store.metadata_path(clip["id"])
    sidecar.write_text("{corrupt", encoding="utf-8")
    broken_id = "y" * 24
    store.path(broken_id).write_bytes(b"not-gzip")
    async with TestClient(TestServer(create_app(clip_dir=tmp_path))) as http:
        ok = await http.get(clip["url"])
        assert ok.status == 200
        assert "10s clip" in await ok.text()
        broken = await http.get(f"/clips/{broken_id}")
        assert broken.status == 503
