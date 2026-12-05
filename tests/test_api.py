import pytest
from fastapi.testclient import TestClient

from api.main import app
from api.schemas import MAX_BATCH_SIZE

SPAM = "Congratulations! You have won a $1000 gift card. Call 08001234567 now to claim"
HAM = "Hi, are we still meeting for lunch tomorrow?"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health_reports_the_served_model(client):
    body = client.get("/health").json()
    assert body["status"] == "ok"
    assert body["model_name"] == "TF-IDF + Logistic Regression"
    assert body["test_metrics"]["precision"] == pytest.approx(0.943)


def test_predict_flags_spam(client):
    response = client.post("/predict", json={"message": SPAM})
    assert response.status_code == 200
    body = response.json()
    assert body["label"] == "spam"
    assert body["is_spam"] is True


def test_predict_passes_ordinary_message(client):
    body = client.post("/predict", json={"message": HAM}).json()
    assert body["label"] == "not_spam"


def test_predict_accepts_a_per_request_threshold(client):
    body = client.post("/predict", json={"message": SPAM, "threshold": 1.0}).json()
    assert body["is_spam"] is False
    assert body["threshold"] == 1.0


@pytest.mark.parametrize("payload", [
    {"message": "   "},
    {"message": ""},
    {},
    {"message": SPAM, "threshold": 1.5},
    {"message": "x" * 2001},
])
def test_bad_requests_are_rejected(client, payload):
    assert client.post("/predict", json=payload).status_code == 422


def test_batch_returns_one_prediction_per_message(client):
    body = client.post("/predict/batch", json={"messages": [SPAM, HAM]}).json()
    assert [p["label"] for p in body["predictions"]] == ["spam", "not_spam"]


def test_batch_rejects_an_oversized_request(client):
    response = client.post("/predict/batch", json={"messages": [HAM] * (MAX_BATCH_SIZE + 1)})
    assert response.status_code == 422


def test_docs_example_does_not_prefill_a_threshold(client):
    """Swagger fills the body from this example. If threshold appears here it gets
    pre-filled with 1.0, which reads as "never spam" and makes the API look broken."""
    schema = client.get("/openapi.json").json()["components"]["schemas"]["PredictRequest"]
    assert schema["examples"] == [{"message": SPAM}]


def test_languages_endpoint_lists_kinyarwanda(client):
    languages = client.get("/languages").json()["languages"]
    codes = [language["code"] for language in languages]
    assert codes[0] == "en", "English should be first, it is the default"
    assert "rw" in codes
    assert next(l for l in languages if l["code"] == "rw")["native_name"] == "Ikinyarwanda"


def test_english_predict_reports_no_translation(client):
    body = client.post("/predict", json={"message": SPAM, "language": "en"}).json()
    assert body["was_translated"] is False
    assert body["translated_text"] is None
    assert body["source_language"] == "en"


def test_translated_message_is_scored_and_reported(client, monkeypatch):
    from api import translation

    monkeypatch.setattr(
        translation, "_providers",
        lambda language: iter([("stub", lambda: type("S", (), {
            "translate": staticmethod(lambda text: "You have won one hundred thousand francs! Call 0788123456 now")
        })())]),
    )
    body = client.post(
        "/predict",
        json={"message": "Watsindiye amafaranga ibihumbi ijana! Hamagara 0788123456 ubu.", "language": "rw"},
    ).json()
    assert body["was_translated"] is True
    assert body["source_language_name"] == "Kinyarwanda"
    assert body["message"].startswith("Watsindiye"), "the original must be echoed back"
    assert "won one hundred thousand" in body["translated_text"]
    assert body["label"] == "spam"


def test_a_translation_failure_is_not_scored(client, monkeypatch):
    """Better a clear error than a prediction made on untranslated text."""
    from api import translation

    monkeypatch.setattr(
        translation, "_providers",
        lambda language: iter([("stub", lambda: type("S", (), {
            "translate": staticmethod(lambda text: (_ for _ in ()).throw(RuntimeError("offline")))
        })())]),
    )
    response = client.post("/predict", json={"message": "Muraho neza", "language": "rw"})
    assert response.status_code == 502
    assert "Could not translate" in response.json()["detail"]


def test_unknown_language_is_rejected(client):
    response = client.post("/predict", json={"message": SPAM, "language": "xx"})
    assert response.status_code == 502
    assert "not one of the supported languages" in response.json()["detail"]
