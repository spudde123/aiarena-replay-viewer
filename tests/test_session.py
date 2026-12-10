import asyncio
import itertools
from dataclasses import replace

import pytest

from sc2_remote_viewer.controls import parse_command
from sc2_remote_viewer.demo import demo_sample, demo_terrain
from sc2_remote_viewer.session import Session


class FakeSC2:
    ws = None

    def __init__(self, end_loop=10000):
        self.loop, self.end_loop = 0, end_loop
        self.closed = False
        self.owners = set()
        self.terrain = demo_terrain()
        self.actions = []

    def owned(self):
        self.owners.add(asyncio.current_task())

    async def __aenter__(self):
        self.owned()
        return self

    async def observe(self):
        self.owned()
        return demo_sample(self.loop), self.loop >= self.end_loop

    async def step(self, count):
        self.owned()
        self.loop += count
        self.actions.append(("step", count))

    async def close(self):
        self.owned()
        self.closed = True


request_ids = itertools.count()


async def send(session, kind, **values):
    command = parse_command({"id": str(next(request_ids)), "type": kind, **values})
    return await asyncio.wait_for(asyncio.shield(session.submit(command)), 2)


async def until(condition):
    async with asyncio.timeout(2):
        while not condition():
            await asyncio.sleep(0.01)


async def test_pause_single_step_and_single_owner():
    fake = FakeSC2()
    session = Session(fps=60, adapter=fake)
    try:
        await session.start()
        assert (await send(session, "pause", paused=True))["status"] == "applied"
        loop = fake.loop
        await asyncio.sleep(0.04)
        assert fake.loop == loop
        assert (await send(session, "step"))["status"] == "applied"
        assert fake.loop == loop + 1
        await send(session, "pause", paused=False)
        assert (await send(session, "step"))["status"] == "error"
    finally:
        await session.close()
    assert fake.closed and fake.owners == {session.task}


async def test_controller_end_closes_in_owner_without_an_extra_step():
    release = asyncio.Event()

    class SlowClose(FakeSC2):
        async def close(self):
            self.owned()
            await release.wait()
            self.closed = True

    fake = SlowClose()
    session = Session(fps=60, adapter=fake)
    try:
        await session.start()
        await send(session, "pause", paused=True)
        loop = fake.loop
        ending = session.submit(parse_command({"id": "end", "type": "end"}))
        after = session.submit(parse_command({"id": "late", "type": "step"}))
        assert (await ending)["status"] == "applied"
        assert (await after)["status"] == "error"
        with pytest.raises(ValueError, match="unavailable"):
            session.submit(parse_command({"id": "too-late", "type": "step"}))
        release.set()
        await until(lambda: session.task.done())
        assert session.end_requested and session.state == "ended"
        assert session.snapshot()["end_reason"] == "controller"
        assert fake.closed and fake.loop == loop
        assert fake.owners == {session.task}
    finally:
        release.set()
        await session.close()


async def test_final_frame_is_retained_and_commands_are_rejected():
    fake = FakeSC2(end_loop=3)
    session = Session(fps=60, adapter=fake)
    try:
        await session.start()
        await until(lambda: session.state == "ended")
        retained = session.slot.sample
        await asyncio.sleep(0.05)
        assert session.slot.sample is retained
        assert not session.task.done()
        assert (await send(session, "step"))["status"] == "error"
        assert (await send(session, "pause", paused=False))["status"] == "error"
    finally:
        await session.close()


async def test_producer_failure_resolves_queued_commands_and_cleans_up():
    class Broken(FakeSC2):
        async def step(self, count):
            raise RuntimeError("engine gone")

    fake = Broken()
    session = Session(fps=60, adapter=fake)
    try:
        await session.start()
        await send(session, "pause", paused=True)
        first = session.submit(parse_command({"id": "one", "type": "step"}))
        second = session.submit(parse_command({"id": "two", "type": "step"}))
        assert (await asyncio.wait_for(first, 1))["status"] == "error"
        assert (await asyncio.wait_for(second, 1))["status"] == "error"
        assert session.state == "error"
        assert fake.closed
        assert session.slot.sample is not None
    finally:
        await session.close()


async def test_startup_failure_waits_for_owned_cleanup():
    class BrokenStartup(FakeSC2):
        async def __aenter__(self):
            self.owned()
            raise RuntimeError("bad replay")

        async def close(self):
            self.owned()
            await asyncio.sleep(0.03)
            self.closed = True

    fake = BrokenStartup()
    session = Session(fps=60, adapter=fake)
    with pytest.raises(RuntimeError, match="bad replay"):
        await session.start()
    assert fake.closed
    assert session.task.done()
    assert fake.owners == {session.task}


class InspectableSC2(FakeSC2):
    def __init__(self, end_loop=10000):
        super().__init__(end_loop)
        from sc2_remote_viewer.production import Product
        from sc2_remote_viewer.units import Position, Unit, UnitScene, Vitals

        tag = (1 << 53) + 1
        unit = Unit(
            tag,
            3,
            Product(48, "Marine"),
            Vitals(37, 45, None, None, None, None),
            position=Position(60, 80),
            focus_position=Position(60, 80),
        )
        self.scene = UnitScene((unit,), (tag,))

    async def observe(self):
        sample, ended = await super().observe()
        return replace(sample, units=self.scene), ended


async def test_inspection_follows_captured_identity_without_stepping():
    fake = InspectableSC2()
    session = Session(fps=60, adapter=fake)
    tag = str(fake.scene.tags[0])
    try:
        await session.start()
        await send(session, "pause", paused=True)
        loop, frame = fake.loop, session.slot.count
        inspection = session.snapshot(selected_tag=tag)["inspection"]
        assert inspection["selected_tag"] == tag
        assert inspection["unit"]["vitals"]["health"] == 37
        # Inspection is read-only: no protocol I/O or simulation step.
        assert fake.loop == loop and session.slot.count == frame
        assert session.snapshot()["inspection"]["status"] == "none"
        # Type/owner changes follow the full tag, not the old roster label.
        unit = replace(
            fake.scene.units[0],
            player_id=7,
            product=replace(fake.scene.units[0].product, id=45, name="SCV"),
        )
        fake.scene = replace(fake.scene, units=(unit,))
        await send(session, "step")
        inspection = session.snapshot(selected_tag=tag)["inspection"]
        assert inspection["unit"]["player_id"] == 7
        assert inspection["unit"]["type_id"] == 45
        fake.scene = replace(fake.scene, units=(), tags=())
        await send(session, "step")
        inspection = session.snapshot(selected_tag=tag)["inspection"]
        assert inspection["status"] == "not_reported"
        assert inspection["unit"] is None
    finally:
        await session.close()
    assert fake.owners == {session.task}


async def test_final_capture_remains_inspectable():
    fake = InspectableSC2(end_loop=1)
    session = Session(fps=60, adapter=fake)
    tag = str(fake.scene.tags[0])
    try:
        await session.start()
        await until(lambda: session.state == "ended")
        inspection = session.snapshot(selected_tag=tag)["inspection"]
        assert inspection["status"] == "reported"
    finally:
        await session.close()


async def test_selection_is_not_a_playback_command():
    session = Session(fps=60)
    try:
        await session.start()
        result = await send(session, "select", tag=None)
        assert result["status"] == "error"
        assert "Unsupported playback command" in result["error"]
    finally:
        await session.close()


async def test_demo_pause_and_step():
    session = Session(fps=60)
    try:
        await session.start()
        await send(session, "pause", paused=True)
        first = session.slot.sample.game_loop
        await send(session, "step")
        assert session.slot.sample.game_loop == first + 1
        assert session.terrain and session.slot.sample.scene
    finally:
        await session.close()
