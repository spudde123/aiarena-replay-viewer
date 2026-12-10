from html.parser import HTMLParser

import pytest
from aiohttp.test_utils import TestClient, TestServer

from sc2_remote_viewer.server import create_app
from sc2_remote_viewer.session import Session


class HeadMetadata(HTMLParser):
    def __init__(self, page):
        super().__init__()
        self.meta = {}
        self.links = {}
        self.in_head = False
        self.feed(page)

    def handle_starttag(self, tag, attrs):
        if tag == "head":
            self.in_head = True
        if not self.in_head:
            return
        attributes = dict(attrs)
        if tag == "meta":
            self.meta[attributes.get("property") or attributes.get("name")] = (
                attributes.get("content")
            )
        elif tag == "link":
            self.links[attributes.get("rel")] = attributes.get("href")

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False


@pytest.mark.parametrize("path", ["/", "/watch", "/index.html", "/lobby.html"])
@pytest.mark.parametrize("origin", [None, "https://replay.example"])
async def test_sharing_metadata_is_in_initial_html(path, origin):
    async with TestClient(
        TestServer(create_app(Session(), public_origin=origin))
    ) as client:
        response = await client.get(path + "?token=private-test-token")
        assert response.status == 200
        assert response.content_type == "text/html"
        page = await response.text()
        head = HeadMetadata(page)
        assert head.meta["og:type"] == "website"
        assert head.meta["og:site_name"] == "SC2 Replay"
        assert head.meta["og:title"] == head.meta["twitter:title"]
        assert head.meta["description"] == head.meta["og:description"]
        assert head.meta["description"] == head.meta["twitter:description"]
        assert head.meta["twitter:card"] == "summary"
        assert "private-test-token" not in page
        assert "<!-- public-sharing-url -->" not in page
        if origin:
            assert head.meta["og:url"] == origin + "/"
            assert head.links["canonical"] == origin + "/"
        else:
            assert "og:url" not in head.meta
            assert "canonical" not in head.links
