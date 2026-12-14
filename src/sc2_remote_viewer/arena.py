"""Server-only AI Arena lookup and bounded, atomic replay cache downloads."""

import asyncio
import base64
import json
import logging
import os
import stat
import tempfile
from pathlib import Path
from urllib.parse import urljoin, urlsplit

import aiohttp

from .errors import ArenaError
from .lobby import match_id as validate_match_id
from .sc2_adapter import replay_version

GRAPHQL = "https://aiarena.net/graphql/"
MAX_REPLAY = 64 * 1024 * 1024
DEFAULT_CACHE_MB = 200
log = logging.getLogger(__name__)
QUERY = """query Replay($id: ID!) {
  node(id: $id) { ... on MatchType {
    databaseId map { name } result { replayFile }
  } }
}"""


def replay_url(value):
    """Never forward the API token or follow upstream URLs to arbitrary hosts."""
    url = urlsplit(value)
    try:
        port = url.port
    except ValueError as exc:
        raise ValueError(
            "AI Arena returned an unsupported replay download host"
        ) from exc
    host = url.hostname or ""
    s3_suffix = ".s3.eu-central-1.amazonaws.com"
    s3_bucket = host[: -len(s3_suffix)] if host.endswith(s3_suffix) else ""
    if (
        url.scheme != "https"
        or "@" in url.netloc
        or url.username is not None
        or url.password is not None
        or port not in (None, 443)
        or not (
            host == "aiarena.net"
            or (
                bool(s3_bucket)
                and not s3_bucket.startswith(".")
                and not s3_bucket.endswith(".")
            )
        )
    ):
        raise ValueError("AI Arena returned an unsupported replay download host")
    return value


async def read_limited(response, limit):
    body = bytearray()
    async for chunk in response.content.iter_chunked(64 * 1024):
        body.extend(chunk)
        if len(body) > limit:
            raise ValueError("AI Arena response exceeded the size limit")
    return bytes(body)


class ArenaClient:
    def __init__(
        self,
        directory: Path,
        token: str,
        *,
        cache_limit_bytes=DEFAULT_CACHE_MB * 1_000_000,
    ):
        if type(cache_limit_bytes) is not int or cache_limit_bytes <= 0:
            raise ValueError("Replay cache threshold must be a positive byte count")
        self.directory, self.token = directory, token
        self.cache_limit_bytes = cache_limit_bytes
        self.http: aiohttp.ClientSession | None = None

    async def start(self):
        self.directory.mkdir(parents=True, exist_ok=True)
        self.http = aiohttp.ClientSession(
            timeout=aiohttp.ClientTimeout(total=90, connect=15, sock_read=30)
        )

    async def close(self):
        if self.http:
            await self.http.close()

    async def resolve(self, match_id: str):
        validate_match_id(match_id)
        path = self.directory / f"{match_id}.SC2Replay"
        if path.is_symlink():
            raise ValueError("Replay cache entry must not be a symlink")
        if path.is_file():
            try:
                if not 0 < path.stat().st_size <= MAX_REPLAY:
                    raise ValueError("Invalid cache size")
                await asyncio.to_thread(replay_version, path)
                return path  # Cache is authoritative; no API request needed.
            except Exception:
                path.unlink(
                    missing_ok=True
                )  # Invalid/partial cache must not poison future requests.
        if not self.token:
            raise ArenaError(
                "AI Arena access is not configured on this server",
                user_message="The server's aiarena.net connection needs attention — please let the site owner know.",
                category="arena_config",
            )
        try:
            return await self._download(match_id, path)
        except (aiohttp.ClientError, TimeoutError) as exc:
            raise ArenaError(
                "AI Arena lookup/download failed or timed out",
                user_message="Could not download the replay from aiarena.net right now. Please try again later.",
                category="arena",
            ) from exc

    def _prune_cache(self):
        """One batch per download; only canonical numeric, regular replay files."""
        files = []
        for path in self.directory.glob("*.SC2Replay"):
            try:
                identifier = int(validate_match_id(path.stem))
            except ValueError:
                continue
            try:
                info = path.lstat()
            except FileNotFoundError:
                continue
            if stat.S_ISREG(info.st_mode):
                files.append((identifier, path, info.st_size))
        if sum(size for _, _, size in files) <= self.cache_limit_bytes:
            return
        removed = 0
        for _, path, _ in sorted(files, key=lambda entry: entry[0])[:10]:
            path.unlink(missing_ok=True)
            removed += 1
        log.info(
            "Replay cache above %s bytes; deleted %s lowest-ID replays",
            self.cache_limit_bytes,
            removed,
        )

    async def _download(self, match_id, path):
        http = self.http
        if http is None:
            raise RuntimeError("AI Arena client is not started")
        relay_id = base64.b64encode(f"MatchType:{match_id}".encode()).decode()
        async with http.post(
            GRAPHQL,
            headers={"Authorization": f"Token {self.token}"},
            json={"query": QUERY, "variables": {"id": relay_id}},
            allow_redirects=False,
        ) as response:
            if response.status in {401, 403}:
                raise ArenaError(
                    f"AI Arena lookup failed (HTTP {response.status})",
                    user_message="The server's aiarena.net connection needs attention — please let the site owner know.",
                    category="arena_config",
                )
            if response.status != 200:
                raise ArenaError(
                    f"AI Arena lookup failed (HTTP {response.status})",
                    user_message="Could not reach aiarena.net right now. Please try again later.",
                    category="arena",
                )
            body = await read_limited(response, 1024 * 1024)
            try:
                payload = json.loads(body)
                match = (payload.get("data") or {}).get("node")
                if payload.get("errors"):
                    raise ArenaError(
                        "AI Arena could not resolve this match",
                        user_message="aiarena.net could not resolve this match right now. Please try again later.",
                        category="arena",
                    )
                if not match or str(match["databaseId"]) != match_id:
                    raise ArenaError(
                        "Match was not found on AI Arena",
                        user_message="Match not found on aiarena.net. Check the match ID.",
                        category="match",
                    )
                url = (match.get("result") or {}).get("replayFile")
                if not url:
                    raise ArenaError(
                        "Match has no downloadable replay yet",
                        user_message="This match has no downloadable replay on aiarena.net yet.",
                        category="match",
                    )
                if not isinstance(url, str):
                    raise ArenaError(
                        "AI Arena returned an invalid replay URL",
                        user_message="aiarena.net returned an unexpected response for this match. Please try again later.",
                        category="arena",
                    )
            except (
                KeyError,
                TypeError,
                AttributeError,
                json.JSONDecodeError,
                UnicodeDecodeError,
            ) as exc:
                raise ArenaError(
                    "AI Arena returned an invalid match response",
                    user_message="aiarena.net returned an unexpected response for this match. Please try again later.",
                    category="arena",
                ) from exc
        # Only prune once a real downloadable replay is confirmed. Cache hits and
        # failed lookups do not delete anything; the lobby has closed the prior engine.
        replay_url(url)
        try:
            await asyncio.to_thread(self._prune_cache)
        except OSError as exc:
            raise ArenaError(
                "Cannot clean replay cache; check server storage permissions",
                user_message="The server couldn't save replay data — please let the site owner know.",
                category="storage",
            ) from exc
        try:
            descriptor, filename = await asyncio.to_thread(
                tempfile.mkstemp, prefix=".download-", dir=self.directory
            )
        except OSError as exc:
            raise ArenaError(
                "Cannot write replay cache; check server storage space and permissions",
                user_message="The server couldn't save replay data — please let the site owner know.",
                category="storage",
            ) from exc
        temp = Path(filename)
        try:
            try:
                with os.fdopen(descriptor, "wb") as output:
                    for _ in range(5):
                        replay_url(url)
                        async with http.get(url, allow_redirects=False) as response:
                            if response.status in {301, 302, 303, 307, 308}:
                                location = response.headers.get("Location")
                                if not location:
                                    raise ArenaError(
                                        "Replay download redirect missing Location header",
                                        user_message="Could not download the replay from aiarena.net right now. Please try again later.",
                                        category="arena",
                                    )
                                url = urljoin(url, location)
                                continue
                            if response.status != 200:
                                raise ArenaError(
                                    f"Replay download failed (HTTP {response.status})",
                                    user_message="Could not download the replay file from aiarena.net right now. Please try again later.",
                                    category="arena",
                                )
                            if (
                                response.content_length
                                and response.content_length > MAX_REPLAY
                            ):
                                raise ArenaError(
                                    "Replay exceeds the 64 MiB download limit",
                                    user_message="This replay exceeds the 64 MiB download limit.",
                                    category="match",
                                )
                            size = 0
                            async for chunk in response.content.iter_chunked(64 * 1024):
                                size += len(chunk)
                                if size > MAX_REPLAY:
                                    raise ArenaError(
                                        "Replay exceeds the 64 MiB download limit",
                                        user_message="This replay exceeds the 64 MiB download limit.",
                                        category="match",
                                    )
                                await asyncio.to_thread(output.write, chunk)
                            break
                    else:
                        raise ArenaError(
                            "Too many replay download redirects",
                            user_message="Could not download the replay from aiarena.net right now. Please try again later.",
                            category="arena",
                        )
            except OSError as exc:
                raise ArenaError(
                    "Cannot write replay cache; check server storage space and permissions",
                    user_message="The server couldn't save replay data — please let the site owner know.",
                    category="storage",
                ) from exc
            try:
                await asyncio.to_thread(replay_version, temp)
            except Exception as exc:
                raise ArenaError(
                    "Downloaded file is not a supported SC2 replay archive",
                    user_message="The downloaded replay file appears corrupted or unsupported.",
                    category="match",
                ) from exc
            try:
                await asyncio.to_thread(temp.replace, path)
            except OSError as exc:
                raise ArenaError(
                    "Cannot write replay cache; check server storage space and permissions",
                    user_message="The server couldn't save replay data — please let the site owner know.",
                    category="storage",
                ) from exc
            return path
        finally:
            temp.unlink(missing_ok=True)
