"""All python-sc2 private API use lives here; never use its global KillSwitch."""

import asyncio
import contextlib
import json
import logging
import os
import re
import socket
import tempfile
import time
from dataclasses import replace
from pathlib import Path

import aiohttp
import mpyq
from s2clientprotocol import common_pb2, raw_pb2
from s2clientprotocol import sc2api_pb2 as pb

from .capture import Sample
from .errors import MissingSC2BuildError, ProcessingTimeoutError, SC2EngineError
from .production import Activity, Catalog, capture_activity
from .replay_data import Participant, ReplayData, load_replay, read_mpq_file
from .scene import (
    FORCE_FIELD,
    ObserverEffectTracker,
    capture_observation_scene,
    capture_terrain,
)
from .units import UnitScene, capture_units


def replay_version(replay: Path) -> tuple[str, str]:
    with replay.open("rb") as file:
        archive = mpyq.MPQArchive(file, listfile=False)
        metadata_bytes = read_mpq_file(archive, "replay.gamemetadata.json", 1024 * 1024)
    if metadata_bytes is None:
        raise ValueError("Replay is missing replay.gamemetadata.json metadata")
    metadata = json.loads(metadata_bytes)
    build, data = str(metadata["BaseBuild"]), metadata["DataVersion"]
    if not re.fullmatch(r"Base\d+", build) or not re.fullmatch(
        r"[0-9a-fA-F]{32}", data
    ):
        raise ValueError("Invalid replay build/data version")
    return build, data


def replay_interface_options(player):
    options = pb.InterfaceOptions(raw=True, score=False)
    if player == 0:
        # Only numeric minimap creep is consumed, never native RGB or camera I/O.
        # Omitting the screen resolution silently disables features on Base75689.
        feature = options.feature_layer
        feature.width = 24
        feature.resolution.x = feature.resolution.y = 1
        feature.minimap_resolution.x = feature.minimap_resolution.y = 256
        feature.crop_to_playable_area = False
        feature.allow_cheating_layers = False
    return options


class SC2Adapter:
    def __init__(
        self,
        root: Path,
        replay: Path,
        player=0,
        map_path=None,
        engine_log=Path("sc2-engine.log"),
    ):
        self.root, self.replay = (
            root.expanduser().resolve(),
            replay.expanduser().resolve(),
        )
        self.player = player
        self.map_path, self.engine_log = map_path, engine_log
        self.process = self.http = self.ws = self.temp = self.log = self.client = None
        self.terrain = None
        self.scene_error = None
        self.replay_data = None
        self.catalog = None
        self.participant_ids = ()
        self._force_field_owners: dict[int, int] = {}
        self._effect_tracker: ObserverEffectTracker | None = None
        self.activity_error = None
        self._activity_error_logged = False
        self._inspection_error_logged = False

    async def __aenter__(self):
        try:
            await self.start()
            return self
        except BaseException:
            await self.close()
            raise

    async def __aexit__(self, *_):
        await self.close()

    async def request(self, **kwargs):
        # python-sc2's cancellation handler waits for another response without
        # a bound. Close the transport on timeout so that drain can finish.
        async def deadline():
            await asyncio.sleep(60)
            await self.ws.close()

        timer = asyncio.create_task(deadline())
        try:
            return await self.client._execute(**kwargs)
        finally:
            timer.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await timer

    async def start(self):
        if not self.replay.is_file():
            raise FileNotFoundError(self.replay)
        build, data = await asyncio.to_thread(replay_version, self.replay)
        executable = self.root / "Versions" / build / "SC2_x64"
        if not executable.is_file():
            raise MissingSC2BuildError(f"Replay needs {executable}", build)
        # Must precede importing python-sc2 (its path lookup is lazy but global).
        os.environ["SC2PATH"] = str(self.root)
        from sc2.client import Client

        with socket.socket() as reservation:
            reservation.bind(("127.0.0.1", 0))
            port = reservation.getsockname()[1]
        self.temp = tempfile.TemporaryDirectory(prefix="sc2-remote-")
        self.log = self.engine_log.open("w")
        args = [
            str(executable),
            "-listen",
            "127.0.0.1",
            "-port",
            str(port),
            "-dataDir",
            str(self.root),
            "-tempDir",
            self.temp.name,
            "-dataVersion",
            data,
        ]
        # Optional Rosetta compatibility library. Only the SC2 child should load it.
        child_env = None
        if preload := os.environ.get("SC2_ROSETTA_PRELOAD"):
            child_env = {**os.environ, "LD_PRELOAD": preload}
        self.process = await asyncio.create_subprocess_exec(
            *args, stdout=self.log, stderr=self.log, env=child_env
        )
        self.http = aiohttp.ClientSession()
        deadline = time.monotonic() + 60
        while True:
            if self.process.returncode is not None:
                raise SC2EngineError(
                    f"SC2 exited ({self.process.returncode}); see {self.engine_log}",
                    user_message="The replay engine crashed while starting up. Please try again, or let the site owner know if it keeps happening.",
                    category="sc2",
                )
            try:
                self.ws = await self.http.ws_connect(
                    f"http://127.0.0.1:{port}/sc2api", max_msg_size=32 * 1024 * 1024
                )
                break
            except aiohttp.ClientConnectorError:
                if time.monotonic() >= deadline:
                    raise ProcessingTimeoutError(
                        f"SC2 startup; see {self.engine_log}",
                        user_message="The replay engine timed out starting up. Please try again, or let the site owner know if it keeps happening.",
                        category="sc2",
                    )
                await asyncio.sleep(0.25)
        self.client = Client(self.ws)
        ping = (await self.request(ping=pb.RequestPing())).ping
        if (
            ping.base_build != int(build[4:])
            or ping.data_version.lower() != data.lower()
        ):
            raise SC2EngineError(
                f"SC2 build/data mismatch: {ping}",
                user_message="The server's SC2 installation doesn't match this replay's build — please let the site owner know.",
                category="sc2_config",
            )
        info = (
            await self.request(
                replay_info=pb.RequestReplayInfo(
                    replay_path=str(self.replay), download_data=False
                )
            )
        ).replay_info
        if info.HasField("error"):
            raise SC2EngineError(
                f"Cannot read replay: {info}",
                user_message="This replay could not be opened by SC2 (it may be corrupted or unsupported).",
                category="match",
            )
        if self.player and self.player not in {
            p.player_info.player_id for p in info.player_info
        }:
            raise ValueError("Observed player is not a replay participant")
        participants = tuple(
            Participant(
                p.player_info.player_id,
                p.player_info.player_name,
                common_pb2.Race.Name(p.player_info.race_actual),
            )
            for p in info.player_info
        )
        self.participant_ids = tuple(p.id for p in participants)
        try:
            self.replay_data = await asyncio.to_thread(
                load_replay, self.replay, participants
            )
        except Exception:
            # Optional panels must never prevent an otherwise playable replay.
            # No future-score fallback from observer 0 (its live scores are zero).
            logging.getLogger(__name__).exception("Replay panels unavailable")
            self.replay_data = ReplayData(
                self.replay.name,
                info.map_name,
                info.base_build,
                info.game_duration_loops,
                participants,
                error="Replay analysis unavailable for this protocol or archive",
            )
        options = replay_interface_options(self.player)

        request = pb.RequestStartReplay(
            replay_path=str(self.replay),
            observed_player_id=self.player,
            realtime=False,
            options=options,
        )
        if self.map_path:
            request.map_data = await asyncio.to_thread(self.map_path.read_bytes)
        result = (await self.request(start_replay=request)).start_replay
        if result.HasField("error"):
            err = result.error
            map_errors = {
                pb.ResponseStartReplay.InvalidMapData,
                pb.ResponseStartReplay.InvalidMapPath,
                pb.ResponseStartReplay.DownloadError,
            }
            replay_errors = {
                pb.ResponseStartReplay.InvalidReplayData,
                pb.ResponseStartReplay.InvalidReplayPath,
            }
            if err in map_errors:
                msg = "This replay's map isn't installed on this server yet — please let the site owner know."
                cat = "sc2_config"
            elif err in replay_errors:
                msg = "This replay could not be opened by SC2 (it may be corrupted or unsupported)."
                cat = "match"
            else:
                msg = "The replay engine could not start this match. Please try again, or let the site owner know if it keeps happening."
                cat = "sc2"
            raise SC2EngineError(
                f"Cannot start replay (check map/data availability): {result}",
                user_message=msg,
                category=cat,
            )
        info = (await self.request(game_info=pb.RequestGameInfo())).game_info
        game_data = None
        try:
            # Private/version-specific python-sc2 dictionaries stay isolated in
            # the adapter. Runtime SC2 data remains authoritative for labels,
            # type attributes, research, and which supplemental IDs exist.
            from sc2.dicts.unit_train_build_abilities import TRAIN_INFO
            from sc2.ids.ability_id import AbilityId

            training = {
                (spec["ability"].value, target.value)
                for options in TRAIN_INFO.values()
                for target, spec in options.items()
            }
            data = (
                await self.request(
                    data=pb.RequestData(
                        unit_type_id=True, ability_id=True, upgrade_id=True
                    )
                )
            ).data
            game_data = data
            self.catalog = await asyncio.to_thread(
                Catalog.from_data,
                data,
                {ability.value: ability.name for ability in AbilityId},
                training,
            )
        except Exception:
            logging.getLogger(__name__).exception(
                "Production/inventory game data unavailable"
            )
            self.activity_error = (
                "Game data unavailable; production and inventory cannot be classified"
            )

        try:
            self.terrain = await asyncio.to_thread(
                capture_terrain,
                info,
                self.catalog,
                self.player,
                game_data,
                "feature_minimap" if self.player == 0 else "raw",
            )
        except Exception:
            logging.getLogger(__name__).exception("Tactical terrain unavailable")
            self.scene_error = "Tactical terrain could not be decoded"
        hints = getattr(self.replay_data, "effect_hints", None)
        self._force_field_owners = dict(hints.force_field_owners) if hints else {}
        self._effect_tracker = (
            ObserverEffectTracker(hints, self.catalog) if self.player == 0 else None
        )

    @staticmethod
    def _analyze_observation(
        raw,
        catalog,
        participant_ids,
        terrain,
        activity_error,
        force_field_owners=None,
    ):
        activity = units = scene = None
        activity_exc = units_exc = scene_exc = None
        raw_units = raw.raw_data.units
        visible_map = {
            u.tag: u
            for u in raw_units
            if u.tag and u.display_type == raw_pb2.Visible and not u.is_blip
        }
        ordered_visible = sorted(visible_map.items())
        ordinary = [(t, u) for t, u in ordered_visible if u.unit_type != FORCE_FIELD]
        if catalog is None:
            activity = Activity(
                available=False, error=activity_error or "Game data unavailable"
            )
            units = UnitScene(
                available=False,
                error="Unit inspection requires game data and a raw observation",
            )
        else:
            try:
                activity = capture_activity(
                    raw_units,
                    catalog,
                    participant_ids,
                    ordered_visible=ordinary,
                )
            except Exception as exc:
                activity_exc = exc
                activity = Activity(
                    available=False, error="Could not analyze this unit observation"
                )
            try:
                units = capture_units(
                    raw_units,
                    catalog,
                    participant_ids,
                    visible_map=visible_map,
                    ordered_visible=ordinary,
                )
            except Exception as exc:
                units_exc = exc
                units = UnitScene(
                    available=False, error="Could not capture unit inspection data"
                )
        if terrain:
            try:
                scene = capture_observation_scene(
                    raw,
                    catalog,
                    terrain,
                    visible_map=visible_map,
                    ordered_visible=ordered_visible,
                    force_field_owners=force_field_owners,
                )
            except Exception as exc:
                scene_exc = exc
        return (
            activity,
            activity_exc,
            units,
            units_exc,
            scene,
            scene_exc,
            ordered_visible,
        )

    async def observe(self):
        response = await self.request(observation=pb.RequestObservation())
        observation = response.observation
        raw = observation.observation
        ended = bool(observation.player_result) or response.status == pb.ended
        if not raw.HasField("raw_data"):
            if ended:
                return None, True
            raise RuntimeError("SC2 returned no raw observation")
        sample = Sample(raw.game_loop, time.monotonic())
        (
            activity,
            activity_exc,
            units,
            units_exc,
            scene,
            scene_exc,
            ordered_visible,
        ) = await asyncio.to_thread(
            self._analyze_observation,
            raw,
            self.catalog,
            self.participant_ids,
            self.terrain,
            self.activity_error,
            self._force_field_owners,
        )
        if activity_exc is None:
            if self.catalog is not None:
                self._activity_error_logged = False
        else:
            if not self._activity_error_logged:
                logging.getLogger(__name__).error(
                    "Unit observation analysis failed", exc_info=activity_exc
                )
            self._activity_error_logged = True
        if units_exc is None:
            if self.catalog is not None:
                self._inspection_error_logged = False
        else:
            if not self._inspection_error_logged:
                logging.getLogger(__name__).error(
                    "Unit inspection capture failed", exc_info=units_exc
                )
            self._inspection_error_logged = True
        if self.terrain:
            if scene_exc is None:
                self.scene_error = None
            else:
                if self.scene_error is None:
                    logging.getLogger(__name__).error(
                        "Tactical scene capture failed", exc_info=scene_exc
                    )
                self.scene_error = "Tactical scene capture unavailable"
        if scene is not None and self._effect_tracker is not None:
            scene = replace(
                scene,
                effects=self._effect_tracker.update(
                    raw.game_loop, ordered_visible, scene.effects
                ),
            )
        return replace(
            sample,
            activity=activity,
            units=units,
            scene=scene,
        ), ended

    async def step(self, count):
        await self.request(step=pb.RequestStep(count=count))

    async def close(self):
        # Only resources created by this adapter. No quit-all, wineserver, or
        # python-sc2 process registry / signal-handler changes.
        # Isolate every step so a transport error cannot skip process reaping.
        error = None
        if self.ws:
            try:
                await self.ws.close()
            except Exception as exc:
                error = error or exc
        if self.http:
            try:
                await self.http.close()
            except Exception as exc:
                error = error or exc
        if self.process and self.process.returncode is None:
            try:
                with contextlib.suppress(ProcessLookupError):
                    self.process.terminate()
                try:
                    await asyncio.wait_for(self.process.wait(), 5)
                except asyncio.TimeoutError:
                    with contextlib.suppress(ProcessLookupError):
                        self.process.kill()
                    await self.process.wait()
            except Exception as exc:
                error = error or exc
        if self.log:
            try:
                self.log.close()
            except Exception as exc:
                error = error or exc
        if self.temp:
            try:
                self.temp.cleanup()
            except Exception as exc:
                error = error or exc
        if error is not None:
            raise error
