"""JSON panels paired to captured RGB, not falsely aligned to browser presentation."""

from .capture import Sample
from .replay_data import ReplayData


def replay_snapshot(data: ReplayData | None, sample: Sample | None, frame_id: int):
    if data is None or sample is None:
        return {"replay": data.metadata() if data else None, "panels": None}
    return {
        "replay": data.metadata(),
        "panels": {
            **data.at(sample.game_loop),
            "frame_id": frame_id,
            "activity": sample.activity.public(sample.game_loop, frame_id)
            if sample.activity
            else None,
            "timing": "capture_boundary",
        },
    }
