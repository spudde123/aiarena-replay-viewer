FROM ghcr.io/astral-sh/uv:0.13.1 AS uv
FROM python:3.11-slim-bookworm AS build
COPY --from=uv /uv /usr/local/bin/uv
WORKDIR /app
COPY pyproject.toml uv.lock README.md LICENSE ./
RUN uv sync --locked --no-dev --no-editable --no-cache --no-python-downloads --no-install-project
COPY src/ src/
RUN uv sync --locked --no-dev --no-editable --no-cache --no-python-downloads

FROM python:3.11-slim-bookworm
# SC2 is a native C++ executable. Rendering is done by the browser.
RUN apt-get update && apt-get install -y --no-install-recommends libstdc++6 \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --uid 1000 --create-home viewer \
    && install -d -o viewer -g viewer /data
WORKDIR /data
COPY --from=build /app/.venv /app/.venv
ENV HOME=/home/viewer \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1
USER viewer
EXPOSE 8080
ENTRYPOINT ["/app/.venv/bin/sc2-remote-viewer"]
CMD ["demo", "--host", "0.0.0.0"]
