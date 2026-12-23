#!/usr/bin/env bash
# Run only against a trusted checkout: dependency installation executes build code.
set -Eeuo pipefail

SOURCE=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)
APP=/opt/sc2-replay-viewer
SC2=/opt/StarCraftII
PYTHON=/opt/sc2-replay-python
DATA=/var/lib/sc2-replay-viewer
UNIT=/etc/systemd/system/sc2-replay-viewer.service
SECRETS=/etc/sc2-replay-viewer.env
SC2_SOURCE=
ENV_SOURCE=
UV=
ORIGIN=
EMBED_ORIGINS=()
EMBED_ARGS=
PORT=8095
TIMELINE_CACHE_MB=500
BAKE_STEP=8
BAKE_TIMEOUT_SECONDS=900
START=false

usage() {
    printf '%s\n' "Usage: sudo bash $0 --uv /absolute/path/to/uv --sc2 /path/to/StarCraftII --origin URL [options]" \
        '  --env-file FILE           Copy secrets (default: checkout/.env on first install)' \
        '  --origin URL              Public HTTPS origin (required; e.g. https://replays.example.com)' \
        '  --embed-origin URL        Origin allowed to frame the viewer (repeatable; http or https)' \
        '  --port NUMBER             Loopback port (default: 8095)' \
        '  --timeline-cache-mb N     Cached timeline LRU limit in MB (default: 500)' \
        '  --bake-step N             Game loops per capture: 1,2,4,8,16 (default: 8)' \
        '  --bake-timeout-seconds N  Wall-clock limit per replay in seconds (default: 900)' \
        '  --start                   Enable and start the service after installation' \
        'Copies SC2; never moves the original. Reruns stop the service for updates.' \
        'Requires systemd, rsync, useradd, runuser, and network access.'
}
fail() { printf 'Error: %s\n' "$*" >&2; exit 1; }
while (($#)); do
    case "$1" in
        --help|-h) usage; exit 0 ;;
        --start) START=true; shift ;;
        --uv|--sc2|--env-file|--origin|--embed-origin|--port|--timeline-cache-mb|--bake-step|--bake-timeout-seconds)
            (($# >= 2)) || fail "Missing value for $1"
            case "$1" in
                --uv) UV=$2 ;; --sc2) SC2_SOURCE=$2 ;; --env-file) ENV_SOURCE=$2 ;;
                --origin) ORIGIN=$2 ;; --embed-origin) EMBED_ORIGINS+=("$2") ;; --port) PORT=$2 ;;
                --timeline-cache-mb) TIMELINE_CACHE_MB=$2 ;; --bake-step) BAKE_STEP=$2 ;;
                --bake-timeout-seconds) BAKE_TIMEOUT_SECONDS=$2 ;;
            esac
            shift 2 ;;
        *) fail "Unknown option: $1" ;;
    esac
done
[[ -n $ORIGIN ]] || fail 'Supply the public HTTPS origin with --origin.'
[[ $EUID == 0 ]] || fail 'Run with sudo (see --help).'
for cmd in rsync systemctl systemd-analyze useradd getent runuser realpath; do
    command -v "$cmd" >/dev/null || fail "Missing required command: $cmd"
done
[[ $UV == /* && -x $UV ]] || fail '--uv must be the absolute path to an executable uv.'
[[ -d $SC2_SOURCE ]] || fail '--sc2 must point to an existing SC2 installation.'
SC2_SOURCE=$(realpath -- "$SC2_SOURCE")
[[ $ORIGIN =~ ^https://[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*(:[0-9]{1,5})?$ ]] || fail 'Use an HTTPS origin without a path or trailing slash.'
if [[ $ORIGIN =~ :([0-9]+)$ ]]; then
    ((10#${BASH_REMATCH[1]} >= 1 && 10#${BASH_REMATCH[1]} <= 65535)) || fail 'Origin port must be 1–65535.'
fi
for embed_origin in "${EMBED_ORIGINS[@]}"; do
    [[ $embed_origin =~ ^https?://[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*(:[0-9]{1,5})?$ ]] || fail 'Use an http or https embed origin without a path or trailing slash.'
    if [[ $embed_origin =~ :([0-9]+)$ ]]; then
        ((10#${BASH_REMATCH[1]} >= 1 && 10#${BASH_REMATCH[1]} <= 65535)) || fail 'Embed origin port must be 1–65535.'
    fi
    EMBED_ARGS+=" --embed-origin $embed_origin"
done
[[ $PORT =~ ^[0-9]{1,5}$ ]] && ((10#$PORT >= 1024 && 10#$PORT <= 65535)) || fail 'Port must be 1024–65535.'
[[ $TIMELINE_CACHE_MB =~ ^[1-9][0-9]{0,5}$ ]] || fail 'Timeline cache MB must be a positive integer.'
[[ $BAKE_STEP =~ ^(1|2|4|8|16)$ ]] || fail 'Bake step must be 1, 2, 4, 8, or 16.'
[[ $BAKE_TIMEOUT_SECONDS =~ ^[1-9][0-9]{0,5}$ ]] || fail 'Bake timeout seconds must be a positive integer.'
if [[ -z $ENV_SOURCE && ! -f $SECRETS ]]; then
    ENV_SOURCE=$SOURCE/.env
fi
[[ -z $ENV_SOURCE || -f $ENV_SOURCE ]] || fail 'Secrets file not found; supply --env-file.'
# Refuse redirects through pre-existing symlinks at deployment destinations.
for path in "$APP" "$SC2" "$PYTHON" "$DATA" "$SECRETS" "$UNIT" /var/cache/sc2-replay-deploy; do
    [[ ! -L $path ]] || fail "Destination is a symlink: $path"
done
[[ $SOURCE != "$APP" && $SOURCE != "$APP/"* ]] || fail 'Run from the original checkout, not /opt/sc2-replay-viewer.'
if [[ $SC2_SOURCE != "$SC2" ]]; then
    [[ $SC2_SOURCE != "$SC2/"* && $SC2 != "$SC2_SOURCE/"* ]] || fail 'SC2 source and destination must not overlap.'
fi

if ! getent passwd sc2viewer >/dev/null; then
    useradd --system --user-group --home-dir "$DATA" --no-create-home --shell /usr/sbin/nologin sc2viewer
fi
[[ $(id -u sc2viewer) != 0 ]] || fail 'Service account must not be root.'
# Never silently reuse a personal account with the same name.
[[ $(getent passwd sc2viewer | cut -d: -f6) == "$DATA" ]] || fail 'Existing sc2viewer account has an unexpected home directory.'

printf 'Installing to %s; SC2 copy: %s. Existing service will be stopped.\n' "$APP" "$SC2"
systemctl stop sc2-replay-viewer.service 2>/dev/null || {
    if systemctl is-active --quiet sc2-replay-viewer.service; then fail 'Could not stop service.'; fi
}
install -d -o root -g root -m 755 "$APP" "$SC2" "$PYTHON"
install -d -o sc2viewer -g "$(id -gn sc2viewer)" -m 700 "$DATA"
# Do not copy credentials, caches, the local environment, or personal runtime data.
rsync -a --delete --safe-links --chown=root:root \
    --exclude='.git/' --exclude='.env*' --exclude='.venv/' --exclude='data/' \
    --exclude='assets/' --exclude='frontend/' --exclude='tests/' \
    --exclude='node_modules/' --exclude='__pycache__/' --exclude='.pytest_cache/' \
    --exclude='.ruff_cache/' --exclude='*.log' "$SOURCE/" "$APP/"
if [[ $SC2_SOURCE != "$SC2" ]]; then
    # Dereference links so the copy does not depend on files under /home.
    # No --delete: preserve previously installed engine builds/maps.
    rsync -aL --chown=root:root "$SC2_SOURCE/" "$SC2/"
fi
chown -R root:root "$SC2" "$PYTHON"
chmod -R u+rwX,go+rX,go-w "$APP" "$SC2" "$PYTHON"
if [[ -n $ENV_SOURCE ]]; then
    if [[ $(realpath -- "$ENV_SOURCE") != "$SECRETS" ]]; then
        install -o root -g root -m 600 "$ENV_SOURCE" "$SECRETS"
    fi
fi
chown root:root "$SECRETS"
chmod 600 "$SECRETS"

# Managed interpreter and dependency cache are outside /home. uv is needed only
# during deployment; the service runs its installed executable directly.
export UV_PYTHON_INSTALL_DIR=$PYTHON
export UV_CACHE_DIR=/var/cache/sc2-replay-deploy
export UV_PYTHON_INSTALL_BIN=false
unset VIRTUAL_ENV PYTHONHOME PYTHONPATH UV_PROJECT_ENVIRONMENT
"$UV" python install 3.11 --no-bin
"$UV" sync --project "$APP" --locked --no-dev --python 3.11 --managed-python --link-mode copy
chown -R root:root "$APP" "$PYTHON"
chmod -R u+rwX,go+rX,go-w "$APP" "$PYTHON"
runuser -u sc2viewer -- "$APP/.venv/bin/python" -c 'import sc2_remote_viewer; import sc2'

# Paths are fixed and numeric/origin arguments validated before interpolation.
UNIT_TMP=$(mktemp "${UNIT}.XXXXXX.service")
trap 'rm -f "$UNIT_TMP"' EXIT
cat > "$UNIT_TMP" <<EOF
[Unit]
Description=SC2 Replay Viewer
Wants=network-online.target
After=network-online.target

[Service]
Type=simple
User=sc2viewer
WorkingDirectory=$APP
EnvironmentFile=$SECRETS
Environment=HOME=$DATA
Environment=XDG_CACHE_HOME=$DATA/.cache
Environment=PYTHONUNBUFFERED=1
Environment=PYTHONDONTWRITEBYTECODE=1
ExecStart=$APP/.venv/bin/sc2-remote-viewer arena --sc2 $SC2 --data-dir $DATA --host 127.0.0.1 --port $PORT --public-origin $ORIGIN --timeline-cache-mb $TIMELINE_CACHE_MB --bake-step $BAKE_STEP --bake-timeout-seconds $BAKE_TIMEOUT_SECONDS$EMBED_ARGS
Restart=on-failure
RestartSec=5
TimeoutStopSec=90
KillMode=control-group
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true
ProtectSystem=strict
ReadWritePaths=$DATA
UMask=0077

[Install]
WantedBy=multi-user.target
EOF
chmod 644 "$UNIT_TMP"
systemd-analyze verify "$UNIT_TMP"
mv -f "$UNIT_TMP" "$UNIT"
trap - EXIT
systemctl daemon-reload
if $START; then
    systemctl enable --now sc2-replay-viewer.service
fi
printf '\nInstalled. The original checkout and SC2 installation were not changed.\n'
printf 'Start: sudo systemctl enable --now sc2-replay-viewer\nLogs: sudo journalctl -u sc2-replay-viewer -f\n'
printf 'Configure HTTPS proxying to 127.0.0.1:%s separately. Test a real replay.\n' "$PORT"
