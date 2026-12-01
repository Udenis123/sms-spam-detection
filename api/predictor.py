"""Loads the trained pipeline and turns messages into predictions."""
import json
from collections.abc import Sequence
from pathlib import Path

import joblib

from api.schemas import Prediction
from src.text_normalizer import clean_message


class ModelNotFoundError(RuntimeError):
    """The trained artifacts are missing; src/train_baseline.py has not been run."""


class SpamPredictor:
    def __init__(self, classifier_path: Path, card_path: Path,
                 threshold_override: float | None = None) -> None:
        for path in (classifier_path, card_path):
            if not path.exists():
                raise ModelNotFoundError(
                    f"{path} not found. Run `python src/train_baseline.py` from the repository root first.")
        self._pipeline = joblib.load(classifier_path)
        self._card: dict = json.loads(card_path.read_text(encoding="utf-8"))
        self._threshold_override = threshold_override

    @property
    def model_name(self) -> str:
        return self._card["model_name"]

    @property
    def trained_at(self) -> str:
        return self._card["trained_at"]

    @property
    def default_threshold(self) -> float:
        return float(self._card["default_threshold"])

    @property
    def active_threshold(self) -> float:
        """The cut-off used when a request does not ask for its own."""
        return self.default_threshold if self._threshold_override is None else self._threshold_override

    def metrics(self, split: str) -> dict:
        return self._card["metrics"][split]

    def predict_many(self, messages: Sequence[str], threshold: float | None = None) -> list[Prediction]:
        """One vectorised pass: the model scores every message in a single call."""
        cut_off = self.active_threshold if threshold is None else threshold
        cleaned = [clean_message(message) for message in messages]
        probabilities = self._pipeline.predict_proba(cleaned)[:, 1]
        return [
            Prediction(message=message,
                       label="spam" if probability >= cut_off else "not_spam",
                       is_spam=bool(probability >= cut_off),
                       spam_probability=round(float(probability), 4),
                       threshold=cut_off,
                       cleaned_text=cleaned_message)
            for message, cleaned_message, probability in zip(messages, cleaned, probabilities)
        ]

    def predict(self, message: str, threshold: float | None = None) -> Prediction:
        return self.predict_many([message], threshold)[0]
