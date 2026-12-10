import asyncio
import os
import tempfile
from pathlib import Path

import pytest

from sc2_remote_viewer.sc2_adapter import SC2Adapter, replay_version


@pytest.mark.parametrize("rosetta", [False, True])
async def test_engine_launch_and_rosetta_preload_scope(tmp_path, monkeypatch, rosetta):
    monkeypatch.delenv("SC2_ROSETTA_PRELOAD", raising=False)
    if rosetta:
        monkeypatch.setenv("SC2_ROSETTA_PRELOAD", "/test/alignmutex.so")
    parent_preload = os.environ.get("LD_PRELOAD")
    replay = tmp_path / "test.SC2Replay"
    replay.touch()
    executable = tmp_path / "Versions/Base75689/SC2_x64"
    executable.parent.mkdir(parents=True)
    executable.touch()
    monkeypatch.setenv("SC2PATH", str(tmp_path))
    monkeypatch.setattr(
        "sc2_remote_viewer.sc2_adapter.replay_version",
        lambda _: ("Base75689", "B" * 32),
    )
    launches = []

    async def intercept(*args, **kwargs):
        launches.append(args)
        if rosetta:
            assert kwargs["env"]["LD_PRELOAD"] == "/test/alignmutex.so"
        else:
            assert kwargs["env"] is None
        assert os.environ.get("LD_PRELOAD") == parent_preload
        raise RuntimeError("spawn intercepted")

    monkeypatch.setattr(asyncio, "create_subprocess_exec", intercept)
    adapter = SC2Adapter(tmp_path, replay, engine_log=tmp_path / "engine.log")
    with pytest.raises(RuntimeError, match="spawn intercepted"):
        async with adapter:
            pass
    assert len(launches) == 1
    assert not Path(adapter.temp.name).exists()


async def test_missing_metadata_fails_before_launch(tmp_path, monkeypatch):
    from unittest.mock import Mock

    replay = tmp_path / "missing-metadata.SC2Replay"
    replay.touch()
    archive = Mock()
    archive.read_file.return_value = None
    monkeypatch.setattr(
        "sc2_remote_viewer.sc2_adapter.mpyq.MPQArchive", lambda _: archive
    )
    adapter = SC2Adapter(tmp_path, replay)
    with pytest.raises(ValueError, match=r"missing replay\.gamemetadata\.json"):
        async with adapter:
            pytest.fail("Missing replay metadata must prevent startup")
    archive.read_file.assert_called_once_with("replay.gamemetadata.json")
    assert adapter.process is None
    assert adapter.temp is None


def test_replay_version_reads_build_and_data_version(tmp_path, monkeypatch):
    import json
    from unittest.mock import Mock

    version = "B89B5D6FA7CBF6452E721311BFBC6CB2"
    archive = Mock()
    archive.read_file.return_value = json.dumps(
        {"BaseBuild": "Base75689", "DataVersion": version}
    ).encode()
    monkeypatch.setattr(
        "sc2_remote_viewer.sc2_adapter.mpyq.MPQArchive", lambda _: archive
    )
    assert replay_version(tmp_path / "valid.SC2Replay") == ("Base75689", version)


async def test_cleanup_targets_owned_process_only(tmp_path):
    import sys

    owned = await asyncio.create_subprocess_exec(
        sys.executable, "-c", "import time; time.sleep(60)"
    )
    unrelated = await asyncio.create_subprocess_exec(
        sys.executable, "-c", "import time; time.sleep(60)"
    )
    adapter = SC2Adapter(tmp_path, tmp_path / "missing.SC2Replay")
    adapter.process = owned
    adapter.temp = tempfile.TemporaryDirectory(prefix="sc2-remote-test-")
    temp = Path(adapter.temp.name)
    try:
        await adapter.close()
        assert owned.returncode is not None
        assert unrelated.returncode is None
        assert not temp.exists()
        await adapter.close()  # idempotent cleanup
    finally:
        if unrelated.returncode is None:
            unrelated.terminate()
        await unrelated.wait()
        if owned.returncode is None:
            owned.kill()
        await owned.wait()


async def test_missing_replay_fails_cleanly(tmp_path):
    adapter = SC2Adapter(tmp_path, tmp_path / "missing.SC2Replay")
    with pytest.raises(FileNotFoundError):
        async with adapter:
            pass
    assert adapter.process is None


@pytest.mark.skipif(
    not (os.environ.get("SC2_SMOKE_ROOT") and os.environ.get("SC2_SMOKE_REPLAY")),
    reason="opt-in local SC2/replay fixture",
)
async def test_real_sc2_capture_and_cleanup(tmp_path):
    adapter = SC2Adapter(
        Path(os.environ["SC2_SMOKE_ROOT"]),
        Path(os.environ["SC2_SMOKE_REPLAY"]),
        engine_log=tmp_path / "engine.log",
    )
    original_request = adapter.request
    starts = []

    async def raw_request(**kwargs):
        assert not ({"action", "obs_action"} & kwargs.keys())
        if "start_replay" in kwargs:
            starts.append(kwargs["start_replay"])
            assert kwargs["start_replay"].options.raw
            assert not kwargs["start_replay"].options.HasField("render")
            assert kwargs["start_replay"].options.feature_layer.resolution.x == 1
            assert (
                kwargs["start_replay"].options.feature_layer.minimap_resolution.x == 256
            )
        return await original_request(**kwargs)

    adapter.request = raw_request
    async with adapter:
        assert len(starts) == 1
        process = adapter.process
        temp = Path(adapter.temp.name)
        first, _ = await adapter.observe()
        assert first.scene is not None
        await adapter.step(2)
        second, _ = await adapter.observe()
        assert second.game_loop > first.game_loop
        assert second.scene and adapter.terrain
        assert adapter.terrain.creep_source == "feature_minimap"
        assert second.scene.creep is not None
        assert adapter.catalog is not None
        assert second.activity is not None and second.activity.available
        assert second.activity.inventory
        assert second.units is not None and second.units.available
        assert second.units.units
        inspected = second.units.units[0]
        assert inspected.player_id in adapter.participant_ids
        assert isinstance(inspected.public()["tag"], str)
        assert inspected.vitals.health is not None
        assert all(
            g.player_id in adapter.participant_ids for g in second.activity.inventory
        )
        assert adapter.replay_data is not None
        assert adapter.replay_data.participants
        panels = adapter.replay_data.at(second.game_loop)
        assert all(
            p["stats"] is None or p["stats"]["sample_loop"] <= second.game_loop
            for p in panels["players"]
        )
        # A repeated observation does not step.
        repeated, _ = await adapter.observe()
        assert repeated.game_loop == second.game_loop
        assert repeated.units == second.units and repeated.activity == second.activity
        await adapter.step(128)
        advanced, _ = await adapter.observe()
        assert advanced.activity.available
        import json

        from sc2_remote_viewer.snapshots import replay_snapshot

        snapshot = replay_snapshot(adapter.replay_data, advanced, 42)
        assert snapshot["panels"]["activity"]["game_loop"] == advanced.game_loop
        assert snapshot["panels"]["activity"]["frame_id"] == 42
        json.dumps(snapshot, allow_nan=False)
    assert process.returncode is not None
    assert not temp.exists()
