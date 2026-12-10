import pytest

from sc2_remote_viewer.controls import Mailbox, RateLimit, parse_command


def cmd(kind="step", id="request", **values):
    return parse_command({"type": kind, "id": id, **values})


@pytest.mark.parametrize(
    "data",
    [
        None,
        [],
        {},
        {"id": 1, "type": "step"},
        {"id": "../x", "type": "step"},
        {"id": "r", "type": "step", "path": "/tmp/x"},
        {"id": "r", "type": "speed", "speed": True},
        {"id": "r", "type": "speed", "speed": float("nan")},
        {"id": "r", "type": "speed", "speed": float("inf")},
        {"id": "r", "type": "speed", "speed": 3},
        {"id": "r", "type": "speed", "speed": 10**500},
        {"id": "r", "type": "pause", "paused": 1},
        {"id": "r", "type": "end", "match_id": "2"},
        {"id": "r", "type": "unknown"},
    ],
)
def test_validation(data):
    with pytest.raises(ValueError):
        parse_command(data)


def test_end_command_is_strict_and_has_no_target_override():
    command = cmd("end")
    assert command.kind == "end" and command.values == {}


async def test_fifo_capacity_and_shutdown():
    mailbox = Mailbox(3)
    first = mailbox.put(cmd(id="first"))
    pause = mailbox.put(cmd("pause", id="pause", paused=True))
    last = mailbox.put(cmd(id="last"))
    with pytest.raises(ValueError, match="full"):
        mailbox.put(cmd(id="overflow"))
    assert [item[0].request_id for item in mailbox.items] == ["first", "pause", "last"]
    mailbox.fail_all("Stopped")
    assert all(f.result()["status"] == "error" for f in (first, pause, last))


def test_rate_limit_burst():
    limiter = RateLimit(rate=0, burst=2)
    assert limiter.allow()
    assert limiter.allow()
    assert not limiter.allow()
