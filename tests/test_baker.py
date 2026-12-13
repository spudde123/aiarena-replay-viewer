import asyncio

import pytest

from sc2_remote_viewer.baker import BakeJob
from sc2_remote_viewer.demo import (
    DEMO_REPLAY,
    demo_sample,
    demo_terrain,
    populate_demo_timeline,
)
from sc2_remote_viewer.timeline import TimelineStore


class FakeAdapter:
    def __init__(self, total_loops=800, *, fail_close=False, slow=False):
        self.total_loops = total_loops
        self.fail_close = fail_close
        self.slow = slow
        self.loop = 0
        self.terrain = demo_terrain()
        self.replay_data = DEMO_REPLAY
        self.closed = False
        self.entered = False
        self.ws = None

    async def __aenter__(self):
        self.entered = True
        return self

    async def observe(self):
        if self.slow:
            await asyncio.sleep(0.02)
        ended = self.loop >= self.total_loops
        return demo_sample(self.loop), ended

    async def step(self, count):
        self.loop += count

    async def close(self):
        self.closed = True
        if self.fail_close:
            raise RuntimeError("reap failed")


async def test_bake_job_produces_progressive_chunks_and_closes_engine(tmp_path):
    store = TimelineStore(tmp_path)
    adapter = FakeAdapter(total_loops=700)
    job = BakeJob(
        adapter,
        store,
        "a1_s8_p0",
        match_id="1",
        label="Match #1",
        source="arena",
        step=8,
    )
    await job.start()
    assert job.state == "ready"
    assert adapter.closed and not job.cleanup_failed
    meta = store.get("a1_s8_p0")
    assert meta is not None and meta["status"] == "ready"
    assert len(meta["chunks"]) >= 2
    assert meta["buffered_loops"] >= 700


async def test_bake_job_cancellation_cleans_engine_and_aborts_partial(tmp_path):
    store = TimelineStore(tmp_path)
    adapter = FakeAdapter(total_loops=5000, slow=True)
    job = BakeJob(adapter, store, "cancel_test", step=8)
    job.start()
    while job.state != "baking":
        await asyncio.sleep(0.01)
    await job.cancel()
    assert job.cancelled
    assert adapter.closed
    assert store.get("cancel_test") is None
    assert not (tmp_path / "cancel_test").exists()


async def test_bake_job_flags_cleanup_failure(tmp_path):
    store = TimelineStore(tmp_path)
    adapter = FakeAdapter(total_loops=16, fail_close=True)
    job = BakeJob(adapter, store, "bad_cleanup", step=8)
    await job.start()
    assert job.cleanup_failed
    assert job.state == "error"


def test_populate_demo_timeline_creates_multi_chunk_timeline():
    store = TimelineStore(None)
    meta = populate_demo_timeline(store, "demo", duration_seconds=60, step=8)
    assert meta["status"] == "ready"
    assert len(meta["chunks"]) >= 4
    clip = store.slice_clip("demo", meta["frame_count"] - 2, 10, None)
    assert clip["version"] == 1
    assert 9 <= clip["duration"] <= 10.5


def test_bake_job_rejects_invalid_step_or_timeout(tmp_path):
    store = TimelineStore(tmp_path)
    with pytest.raises(ValueError, match="Bake step"):
        BakeJob(FakeAdapter(), store, "x", step=3)
    with pytest.raises(ValueError, match="Bake step"):
        BakeJob(FakeAdapter(), store, "x", step=True)
    with pytest.raises(ValueError, match="Bake timeout"):
        BakeJob(FakeAdapter(), store, "x", timeout=0)
