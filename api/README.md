# SMS Spam Detection API

A FastAPI service that classifies an English SMS message as **spam** or **not spam**.
It serves the TF-IDF + Logistic Regression pipeline chosen on the validation split
(test: accuracy 98.6%, precision 94.3%, recall 93.3%, F1 0.938).

## Run it

```bash
pip install -r requirements.txt -r api/requirements.txt
python src/train_baseline.py        # writes models/spam_classifier.joblib (skip if it exists)
uvicorn api.main:app --reload
```

Always run from the **repository root** — `api` and `src` are imported as packages.
Interactive docs: <http://127.0.0.1:8000/docs>

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/` | service name, version and where the docs are |
| `GET` | `/health` | which model is loaded, its threshold and its test metrics |
| `POST` | `/predict` | classify one message |
| `POST` | `/predict/batch` | classify up to 200 messages in one request |

### `POST /predict`

```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H 'Content-Type: application/json' \
  -d '{"message": "URGENT! You have won a FREE membership in our £100,000 Prize Jackpot!"}'
```

```json
{
  "message": "URGENT! You have won a FREE membership in our £100,000 Prize Jackpot!",
  "label": "spam",
  "is_spam": true,
  "spam_probability": 0.9614,
  "threshold": 0.5,
  "cleaned_text": "urgent ! you have won a free membership in our moneytoken prize jackpot !"
}
```

`cleaned_text` is what the model actually scored. It is returned so a surprising
prediction can be traced back to the text the model saw.

### Choosing the threshold

A message is called spam when `spam_probability >= threshold`.

- **0.5** (default) — the balanced setting the reported metrics were measured at.
- **0.70** — reaches ~95% precision on the validation split (fewer false alarms,
  more missed spam). Measured on validation only, not confirmed on test.

Set it for one request with `{"message": "...", "threshold": 0.7}`, or for the whole
service with `SPAM_THRESHOLD=0.7` (see `api/example.env`).

## Layout

| File | Role |
|---|---|
| `main.py` | FastAPI app, routes, model loading at start-up |
| `predictor.py` | loads the pipeline, cleans input, returns predictions |
| `schemas.py` | request/response contract and input validation |
| `config.py` | settings, overridable with `SPAM_*` environment variables |

The service never reimplements the cleaning rules: it calls `clean_message()` from
[`src/text_normalizer.py`](../src/text_normalizer.py), the same function that produced
the training data. `tests/test_text_normalizer.py` asserts that all 3,567 training rows
are reproduced by that path, which is what keeps training and serving in step.

## Tests

```bash
python -m pytest tests/ -q
```
