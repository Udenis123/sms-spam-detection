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
| `GET` | `/languages` | the languages a message may be written in |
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

### Messages in other languages

The classifier was trained on English SMS only, so a message in any other language is
translated to English first and the **translation** is what gets scored. Name the
language with `language` (default `"en"`, meaning no translation):

```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H 'Content-Type: application/json' \
  -d '{"message": "Watsindiye amafaranga ibihumbi ijana! Hamagara 0788123456 ubu.", "language": "rw"}'
```

```json
{
  "label": "spam",
  "is_spam": true,
  "spam_probability": 0.9561,
  "source_language": "rw",
  "source_language_name": "Kinyarwanda",
  "was_translated": true,
  "translated_text": "You have won one hundred thousand francs! Call 0788123456 now.",
  "cleaned_text": "you have won one hundred thousand francs ! call phonetoken now to claim your prize"
}
```

`GET /languages` lists the twelve codes. `translated_text` and `was_translated` are
returned so the verdict can be traced back through the translation — a loose translation
can change the result, and that should be visible rather than guessed at.

The language is **given, not detected**: `langdetect` reads Kinyarwanda as Swahili and
Swahili as Indonesian, so auto-detection would quietly translate from the wrong language
for the two that matter most here.

Translation calls out to MyMemory (Google's free endpoint rejects most requests as
rate-limited), so it needs an internet connection. When every provider fails the API
returns **502** rather than scoring the message in the wrong language.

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
| `translation.py` | the supported languages and the message → English step |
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
