"""Request and response shapes. These are the API's contract."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

MAX_MESSAGE_LENGTH = 2_000
MAX_BATCH_SIZE = 200
DEFAULT_LANGUAGE = "en"

SPAM_EXAMPLE = "Congratulations! You have won a $1000 gift card. Call 08001234567 now to claim"
HAM_EXAMPLE = "Hi, are we still meeting for lunch tomorrow?"


def _require_text(value: str) -> str:
    if not value.strip():
        raise ValueError("message must contain at least one non-whitespace character")
    return value


class PredictRequest(BaseModel):
    # Without an explicit example, Swagger UI invents one from the constraints and
    # pre-fills threshold with its maximum (1.0), which silently means "never spam".
    model_config = ConfigDict(json_schema_extra={"examples": [{"message": SPAM_EXAMPLE}]})

    message: str = Field(max_length=MAX_MESSAGE_LENGTH, examples=[SPAM_EXAMPLE])
    language: str = Field(
        default=DEFAULT_LANGUAGE,
        description="Language the message is written in, from GET /languages. Anything "
                    "other than 'en' is translated to English before scoring.")
    threshold: float | None = Field(
        default=None, ge=0.0, le=1.0,
        description="Optional. Leave this out and the service default (0.5) is used. "
                    "Only set it to trade precision against recall, e.g. 0.7 for fewer "
                    "false alarms. A value of 1.0 means nothing is ever called spam.")

    _check_message = field_validator("message")(_require_text)


class BatchPredictRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={"examples": [{"messages": [SPAM_EXAMPLE, HAM_EXAMPLE]}]})

    messages: list[str] = Field(min_length=1, max_length=MAX_BATCH_SIZE,
                                examples=[[SPAM_EXAMPLE, HAM_EXAMPLE]])
    threshold: float | None = Field(
        default=None, ge=0.0, le=1.0,
        description="Optional. Leave this out to use the service default (0.5).")
    language: str = Field(default=DEFAULT_LANGUAGE, description="Applies to every message in the batch.")

    @field_validator("messages")
    @classmethod
    def check_messages(cls, value: list[str]) -> list[str]:
        for message in value:
            if len(message) > MAX_MESSAGE_LENGTH:
                raise ValueError(f"each message must be at most {MAX_MESSAGE_LENGTH} characters")
            _require_text(message)
        return value


class Prediction(BaseModel):
    message: str
    label: Literal["spam", "not_spam"]
    is_spam: bool
    spam_probability: float = Field(description="0.0 = certainly normal, 1.0 = certainly spam.")
    threshold: float
    cleaned_text: str = Field(
        description="The message after the same cleaning used in training. Shown so a "
                    "surprising prediction can be traced back to what the model actually saw.")
    source_language: str = DEFAULT_LANGUAGE
    source_language_name: str = "English"
    translated_text: str | None = Field(
        default=None,
        description="The English the model scored, when the message was translated. Null for English input.")
    was_translated: bool = False


class BatchPredictResponse(BaseModel):
    predictions: list[Prediction]


class HealthResponse(BaseModel):
    model_config = ConfigDict(protected_namespaces=())

    status: Literal["ok"]
    model_name: str
    default_threshold: float
    active_threshold: float
    trained_at: str
    test_metrics: dict[str, float]


class LanguageOption(BaseModel):
    code: str
    name: str
    native_name: str


class LanguagesResponse(BaseModel):
    languages: list[LanguageOption]
