"""
SMS Spam Detection API
======================
Send an SMS message, get back spam / not spam with a confidence score.

Run from the repository root:
    uvicorn api.main:app --reload
Interactive docs: http://127.0.0.1:8000/docs
"""
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from api.config import get_settings
from api.predictor import SpamPredictor
from api.schemas import (BatchPredictRequest, BatchPredictResponse, HealthResponse,
                         Prediction, PredictRequest)

RATE_METRICS = ("accuracy", "precision", "recall", "f1")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Load the model once at start-up rather than on every request."""
    settings = get_settings()
    app.state.predictor = SpamPredictor(settings.classifier_path, settings.card_path, settings.threshold)
    yield


app = FastAPI(
    title="SMS Spam Detection API",
    description="Classifies an English SMS message as spam or normal, using the "
                "TF-IDF + Logistic Regression model selected on the validation split.",
    version="1.0.0",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def get_predictor(request: Request) -> SpamPredictor:
    return request.app.state.predictor


PredictorDep = Annotated[SpamPredictor, Depends(get_predictor)]


@app.get("/", tags=["meta"])
def index() -> dict[str, str]:
    return {"service": app.title, "version": app.version, "docs": "/docs", "health": "/health"}


@app.get("/health", response_model=HealthResponse, tags=["meta"])
def health(predictor: PredictorDep) -> HealthResponse:
    """What is being served, and how it scored on the held-out test split."""
    test_metrics = predictor.metrics("test")
    return HealthResponse(
        status="ok",
        model_name=predictor.model_name,
        default_threshold=predictor.default_threshold,
        active_threshold=predictor.active_threshold,
        trained_at=predictor.trained_at,
        test_metrics={name: test_metrics[name] for name in RATE_METRICS},
    )


@app.post("/predict", response_model=Prediction, tags=["predict"])
def predict(payload: PredictRequest, predictor: PredictorDep) -> Prediction:
    """Classify one message."""
    return predictor.predict(payload.message, payload.threshold)


@app.post("/predict/batch", response_model=BatchPredictResponse, tags=["predict"])
def predict_batch(payload: BatchPredictRequest, predictor: PredictorDep) -> BatchPredictResponse:
    """Classify many messages in one request."""
    return BatchPredictResponse(predictions=predictor.predict_many(payload.messages, payload.threshold))
