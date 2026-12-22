import shlex
from pathlib import Path
from string import Template
from types import SimpleNamespace

import pytest

from sc2_remote_viewer import cli
from sc2_remote_viewer.baker import SingleMatchRunner
from sc2_remote_viewer.lobby import Lobby
from sc2_remote_viewer.local_replays import LocalLobby


@pytest.fixture
def launch(monkeypatch):
    for key in ["SC2PATH", "AI_ARENA_TOKEN", "SECRET_WORD", "END_MATCH_SECRET_WORD"]:
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setattr(cli, "load_dotenv", lambda *_: False)
    adapters, apps, runs = [], [], []

    def adapter(*args, **kwargs):
        adapters.append((args, kwargs))
        return object()

    def app(**kwargs):
        apps.append(kwargs)
        return kwargs

    monkeypatch.setattr(cli, "SC2Adapter", adapter)
    monkeypatch.setattr(cli, "create_app", app)
    monkeypatch.setattr(cli.web, "run_app", lambda app, **kwargs: runs.append(kwargs))
    return SimpleNamespace(adapters=adapters, apps=apps, runs=runs)


@pytest.mark.parametrize(
    "embed_args,expected",
    [
        ("", []),
        (
            " --embed-origin https://pi.example --embed-origin http://127.0.0.1:8799",
            ["https://pi.example", "http://127.0.0.1:8799"],
        ),
    ],
)
def test_deployment_service_command_uses_valid_cli_options(embed_args, expected):
    script = (Path(__file__).parents[1] / "scripts/deploy-systemd.sh").read_text()
    template = next(
        line.removeprefix("ExecStart=")
        for line in script.splitlines()
        if line.startswith("ExecStart=")
    )
    command = Template(template).substitute(
        APP="/opt/viewer",
        SC2="/opt/StarCraftII",
        DATA="/var/lib/viewer",
        PORT="8095",
        ORIGIN="https://watch.example",
        TIMELINE_CACHE_MB="500",
        BAKE_STEP="8",
        BAKE_TIMEOUT_SECONDS="900",
        EMBED_ARGS=embed_args,
    )
    args = cli.build_parser().parse_args(shlex.split(command)[1:])
    assert args.command == "arena" and args.sc2 == Path("/opt/StarCraftII")
    assert (
        args.port == 8095
        and args.timeline_cache_mb == 500
        and args.bake_step == 8
        and args.bake_timeout_seconds == 900
        and args.embed_origin == expected
    )


def test_no_arguments_show_help_without_starting_anything(launch, capsys):
    cli.main([])
    output = capsys.readouterr().out
    assert "{arena,local,demo}" in output
    assert not launch.apps and not launch.adapters and not launch.runs


@pytest.mark.parametrize("command", [None, "arena", "local", "demo"])
def test_help_is_available_without_sc2_or_secrets(launch, capsys, command):
    with pytest.raises(SystemExit) as exit:
        cli.main(([command] if command else []) + ["--help"])
    assert exit.value.code == 0
    output = capsys.readouterr().out
    if command:
        assert ("--sc2" in output) == (command != "demo")
        assert ("--data-dir" in output) == (command != "demo")
        assert ("--bake-step" in output) == (command != "demo")
        assert ("--timeline-cache-mb" in output) == (command != "demo")
        assert ("--replay-cache-mb" in output) == (command == "arena")
    assert not launch.apps


def test_demo_only_needs_common_web_options(launch):
    cli.main(
        [
            "demo",
            "--host",
            "0.0.0.0",
            "--port",
            "8099",
            "--public-origin",
            "https://watch.example",
            "--embed-origin",
            "https://pi.example",
            "--embed-origin",
            "http://127.0.0.1:8799",
        ]
    )
    options = launch.apps[0]
    assert options["lobby"] is None and options["runner"] is None
    assert options["default_timeline"] == "demo"
    assert options["store"].get("demo")["status"] == "ready"
    assert options["clip_dir"] is None
    assert not launch.adapters
    assert options["public_origin"] == "https://watch.example"
    assert options["frame_ancestors"] == [
        "https://pi.example",
        "http://127.0.0.1:8799",
    ]
    assert launch.runs[0]["host"] == "0.0.0.0" and launch.runs[0]["port"] == 8099


@pytest.mark.parametrize("folder", [False, True])
def test_local_path_selects_file_or_folder_without_arena_credentials(
    tmp_path, monkeypatch, launch, folder
):
    file = tmp_path / "match.SC2Replay"
    file.write_bytes(b"fixture")
    path = tmp_path if folder else file
    monkeypatch.setenv("SC2PATH", "/unused")
    data = tmp_path / "data"
    cli.main(
        [
            "local",
            str(path),
            "--data-dir",
            str(data),
            "--bake-step",
            "4",
            "--player",
            "2",
            "--map",
            "/map.SC2Map",
            "--timeline-cache-mb",
            "250",
            "--bake-timeout-seconds",
            "120",
        ]
    )
    options = launch.apps[0]
    assert options["clip_dir"] == data.resolve() / "clips"
    assert options["store"].root == data.resolve() / "timelines"
    assert options["store"].cache_limit_bytes == 250_000_000
    if folder:
        manager = options["lobby"]
        assert options["runner"] is None and isinstance(manager, LocalLobby)
        assert not launch.adapters
        assert manager.step == 4 and manager.bake_timeout == 120
        assert [entry["name"] for entry in manager.public()["replays"]] == [file.name]
        manager.adapter_factory(file, "catalog-id")
        expected_log = data / "logs/catalog-id.log"
    else:
        runner = options["runner"]
        assert options["lobby"] is None and isinstance(runner, SingleMatchRunner)
        assert runner.step == 4 and runner.bake_timeout == 120
        runner.adapter_factory(file, "local")
        expected_log = data / "logs/local.log"
    assert launch.adapters == [
        (
            (Path("/unused"), file),
            {
                "player": 2,
                "map_path": Path("/map.SC2Map"),
                "engine_log": expected_log,
            },
        )
    ]
    assert (data / "logs").is_dir() and not (data / "replays").exists()


def test_local_detects_directory_even_with_replay_extension(tmp_path, launch):
    folder = tmp_path / "folder.SC2Replay"
    folder.mkdir()
    cli.main(
        ["local", str(folder), "--sc2", "/unused", "--data-dir", str(tmp_path / "data")]
    )
    assert isinstance(launch.apps[0]["lobby"], LocalLobby)
    assert not launch.adapters


def test_arena_uses_cache_settings_secrets_and_lazy_adapter_factory(
    tmp_path, monkeypatch, launch
):
    monkeypatch.setenv("SECRET_WORD", "clear-word")
    monkeypatch.setenv("END_MATCH_SECRET_WORD", "end-word")
    monkeypatch.setenv("AI_ARENA_TOKEN", "private-token")
    cli.main(
        [
            "arena",
            "--sc2",
            "/unused",
            "--data-dir",
            str(tmp_path),
            "--replay-cache-mb",
            "123",
            "--timeline-cache-mb",
            "600",
            "--bake-step",
            "4",
        ]
    )
    options = launch.apps[0]
    manager = options["lobby"]
    assert isinstance(manager, Lobby) and not isinstance(manager, LocalLobby)
    assert not launch.adapters
    assert (
        manager.secret_word == "clear-word"
        and manager.end_match_secret_word == "end-word"
    )
    assert manager.step == 4
    assert manager.arena.token == "private-token"
    assert manager.arena.directory == tmp_path / "replays"
    assert options["store"].root == tmp_path.resolve() / "timelines"
    assert options["store"].cache_limit_bytes == 600_000_000
    assert options["clip_dir"] == tmp_path.resolve() / "clips"
    assert manager.arena.cache_limit_bytes == 123_000_000
    manager.adapter_factory(tmp_path / "123.SC2Replay", "123")
    assert launch.adapters[0][1]["engine_log"] == tmp_path / "logs/123.log"


@pytest.mark.parametrize("command", ["arena", "local"])
def test_real_replays_require_sc2_installation(launch, capsys, command):
    with pytest.raises(SystemExit) as exit:
        cli.main([command] + (["."] if command == "local" else []))
    assert exit.value.code == 2
    assert "requires --sc2 (or SC2PATH)" in capsys.readouterr().err
    assert not launch.apps


def test_local_rejects_missing_path_before_creating_data(tmp_path, launch, capsys):
    data = tmp_path / "data"
    with pytest.raises(SystemExit):
        cli.main(
            [
                "local",
                str(tmp_path / "missing"),
                "--sc2",
                "/unused",
                "--data-dir",
                str(data),
            ]
        )
    assert "Cannot open local replay path" in capsys.readouterr().err
    assert not data.exists() and not launch.apps


@pytest.mark.parametrize(
    "args",
    [
        ["local"],
        ["demo", "--sc2", "/unused"],
        ["demo", "--data-dir", "data"],
        ["demo", "--bake-step", "8"],
        ["local", ".", "--replay-cache-mb", "200"],
        ["arena", "unexpected.SC2Replay"],
    ],
)
def test_missing_paths_and_mode_specific_options_are_rejected(launch, args):
    with pytest.raises(SystemExit) as exit:
        cli.main(args)
    assert exit.value.code == 2 and not launch.apps


@pytest.mark.parametrize(
    "flag,values,error",
    [
        ("--port", ["0", "65536", "-1"], "--port must be"),
        ("--bake-step", ["0", "3", "32"], "--bake-step must be"),
        ("--player", ["-1", "17"], "--player must be"),
        ("--timeline-cache-mb", ["0", "-1"], "--timeline-cache-mb must be positive"),
        (
            "--bake-timeout-seconds",
            ["0", "-1"],
            "--bake-timeout-seconds must be positive",
        ),
        ("--replay-cache-mb", ["0", "-1"], "--replay-cache-mb must be positive"),
        (
            "--public-origin",
            [
                "https://watch.example/",
                "https://watch.example/path",
                "https://@watch.example",
                "https://:secret@watch.example",
                "https://:8080",
                "https://watch.example:99999",
            ],
            "--public-origin must be an origin",
        ),
        (
            "--embed-origin",
            [
                "https://pi.example/",
                "https://pi.example/path",
                "https://pi.example:99999",
                "https://pi.example;script-src *",
                "https://pi.example extra",
                "ftp://pi.example",
            ],
            "--embed-origin must be an origin",
        ),
    ],
)
def test_option_bounds_remain_enforced(launch, capsys, flag, values, error):
    for value in values:
        with pytest.raises(SystemExit) as exit:
            cli.main(["arena", "--sc2", "/unused", flag, value])
        assert exit.value.code == 2
        assert error in capsys.readouterr().err
    assert not launch.apps


@pytest.mark.parametrize("word", ["", "1234", "x" * 513])
def test_arena_requires_valid_clear_secret(launch, monkeypatch, capsys, word):
    monkeypatch.setenv("SECRET_WORD", word)
    with pytest.raises(SystemExit) as exit:
        cli.main(["arena", "--sc2", "/unused"])
    assert exit.value.code == 2
    assert "Set SECRET_WORD" in capsys.readouterr().err
    assert not launch.apps


@pytest.mark.parametrize("word", ["1234", "clear-word", "x" * 513])
def test_arena_rejects_invalid_or_colliding_end_secret(
    launch, monkeypatch, capsys, word
):
    monkeypatch.setenv("SECRET_WORD", "clear-word")
    monkeypatch.setenv("END_MATCH_SECRET_WORD", word)
    with pytest.raises(SystemExit) as exit:
        cli.main(["arena", "--sc2", "/unused"])
    assert exit.value.code == 2
    assert "END_MATCH_SECRET_WORD must be" in capsys.readouterr().err
    assert not launch.apps


def test_prune_logs_retains_newest_regular_logs(tmp_path):
    import os

    for i in range(55):
        log_file = tmp_path / f"match-{i}.log"
        log_file.write_text("log")
        os.utime(log_file, (1000 + i, 1000 + i))
    cli._prune_logs(tmp_path, keep=50)
    remaining = sorted(p.name for p in tmp_path.glob("*.log"))
    assert len(remaining) == 50
    assert "match-0.log" not in remaining
    assert "match-54.log" in remaining
