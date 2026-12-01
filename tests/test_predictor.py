import pytest

from api.config import get_settings
from api.predictor import ModelNotFoundError, SpamPredictor

SPAM = "Congratulations! You have won a $1000 gift card. Call 08001234567 now to claim"
HAM = "Hi, are we still meeting for lunch tomorrow?"


@pytest.fixture(scope="module")
def predictor() -> SpamPredictor:
    settings = get_settings()
    return SpamPredictor(settings.classifier_path, settings.card_path)


def test_obvious_spam_is_flagged(predictor):
    result = predictor.predict(SPAM)
    assert result.is_spam is True
    assert result.label == "spam"
    assert result.spam_probability > 0.5


def test_ordinary_message_is_not_flagged(predictor):
    result = predictor.predict(HAM)
    assert result.is_spam is False
    assert result.label == "not_spam"
    assert result.spam_probability < 0.5


def test_threshold_override_changes_the_decision(predictor):
    strict = predictor.predict(SPAM, threshold=1.0)
    assert strict.is_spam is False
    assert strict.threshold == 1.0


def test_batch_keeps_input_order_and_length(predictor):
    results = predictor.predict_many([HAM, SPAM, HAM])
    assert [r.is_spam for r in results] == [False, True, False]
    assert [r.message for r in results] == [HAM, SPAM, HAM]


def test_cleaned_text_is_returned_for_tracing(predictor):
    assert "moneytoken" in predictor.predict(SPAM).cleaned_text


def test_missing_artifacts_fail_loudly(tmp_path):
    with pytest.raises(ModelNotFoundError):
        SpamPredictor(tmp_path / "nope.joblib", tmp_path / "nope.json")
