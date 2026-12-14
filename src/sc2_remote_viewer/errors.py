"""Structured, user-friendly error classification separating upstream, match, SC2, and server faults."""


class UserFacingErrorMixin:
    """Carries a safe, visitor-facing message alongside technical log details."""

    user_message: str
    category: str


class ArenaError(UserFacingErrorMixin, ValueError):
    def __init__(
        self,
        detail: str,
        *,
        user_message: str | None = None,
        category: str = "arena",
    ):
        super().__init__(detail)
        self.user_message = user_message or detail
        self.category = category


class MissingSC2BuildError(UserFacingErrorMixin, FileNotFoundError):
    def __init__(self, detail: str, build: str):
        super().__init__(detail)
        self.user_message = (
            f"This replay uses SC2 version {build}, which isn't installed on this "
            "server — please let the site owner know."
        )
        self.category = "sc2_config"


class SC2EngineError(UserFacingErrorMixin, RuntimeError):
    def __init__(
        self,
        detail: str,
        *,
        user_message: str,
        category: str = "sc2",
    ):
        super().__init__(detail)
        self.user_message = user_message
        self.category = category


class ProcessingTimeoutError(UserFacingErrorMixin, TimeoutError):
    def __init__(self, detail: str, *, user_message: str, category: str = "timeout"):
        super().__init__(detail)
        self.user_message = user_message
        self.category = category


def classify_error(exc: BaseException, *, stage: str) -> tuple[str, str]:
    """Return (category, safe_user_message) without exposing internal paths or stack traces."""
    if isinstance(exc, UserFacingErrorMixin):
        return exc.category, exc.user_message
    if isinstance(exc, TimeoutError):
        if stage == "fetch":
            return (
                "arena",
                "Downloading the replay from aiarena.net timed out. Please try again later.",
            )
        return (
            "timeout",
            "This replay took too long to process and timed out.",
        )
    if isinstance(exc, OSError):
        return (
            "storage",
            "The server couldn't save replay data — please let the site owner know.",
        )
    if isinstance(exc, ValueError):
        return (stage, str(exc))
    if stage == "fetch":
        return (
            "arena",
            "Could not download the replay from aiarena.net right now. Please try again later.",
        )
    return (
        "sc2",
        "The replay engine failed while processing this match. Please try again, "
        "or let the site owner know if it keeps happening.",
    )
