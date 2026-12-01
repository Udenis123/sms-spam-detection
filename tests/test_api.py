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
