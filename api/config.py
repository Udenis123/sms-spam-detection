"""Runtime configuration. Every value can be overridden with a SPAM_* environment variable."""
from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="SPAM_", extra="ignore")

    classifier_path: Path = REPO_ROOT / "models" / "spam_classifier.joblib"
    card_path: Path = REPO_ROOT / "models" / "model_card.json"

    # None means "use the default_threshold recorded in model_card.json", so the
    # decision threshold is never defined in two places.
    threshold: float | None = Field(default=None, ge=0.0, le=1.0)

    cors_origins: list[str] = ["*"]


@lru_cache
def get_settings() -> Settings:
    return Settings()
