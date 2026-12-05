# SMS Spam Detection (English)

A machine-learning project that classifies SMS messages as **spam** or **normal (ham)**.
Built during the two-week *Advanced Applied Artificial Intelligence* training.

**Current stage:** data cleaned, four models compared, the chosen model served over a
FastAPI endpoint, and a React web page on top of it (Week 1 + API + UI).

## Problem

Mobile phone users receive unwanted and fraudulent SMS messages, including misleading advertisements, phishing attempts, and messages designed to obtain personal or financial information. Identifying them depends on manual inspection, which is difficult because fraudulent messages imitate legitimate communication. This project builds a model that automatically classifies a message as spam or normal.

- **AI task:** binary text classification
- **Input:** the SMS text
- **Target:** `label` (1 = spam, 0 = normal)

## Data

Source: [UCI SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) (Almeida & Gómez Hidalgo, 2011), English only.

The raw and cleaned data files are included in this repository. `src/prepare_data.py` can rebuild exactly the same cleaned data and splits from the raw file (random seed 42); if the raw file is missing it downloads it.

| | Messages | Normal | Spam |
|---|---|---|---|
| Raw (`data/raw/SMSSpamCollection`) | 5,574 | 4,827 | 747 |
| Cleaned (`data/processed/sms_clean_english.csv`) | 5,097 | 4,500 | 597 |
| Train (`train.csv`, 70%) | 3,567 | 3,149 | 418 |
| Validation (`val.csv`, 15%) | 765 | 675 | 90 |
| Test (`test.csv`, 15%) | 765 | 676 | 89 |

### Cleaning steps (`src/prepare_data.py`)

1. Raw file kept unchanged; all work done on a copy
2. Checked labels and missing values (none missing)
3. Same format for every message: lowercase; links → `urltoken`, phone numbers → `phonetoken`, money → `moneytoken`, other numbers → `numtoken`, e-mails → `emailtoken`
4. Tokenized (split into words, common English stopwords removed, spam words such as *free, win, call, now* kept)
5. Removed 2 messages with no words left, 415 exact duplicates, and 60 near-duplicates (identical after cleaning)
6. Flagged 63 unusually long messages (kept, not deleted)
7. Stratified split 70 / 15 / 15 with random seed 42; no message appears in both train and test

Every decision and its numbers are in [`reports/data_quality_log.md`](reports/data_quality_log.md).

## Model comparison

All four models are trained on `train.csv` only. The model to ship is chosen on the
**validation** split; the test split is reported once, for the final write-up.

| Model | Split | Accuracy | Precision | Recall | F1 |
|---|---|---|---|---|---|
| Dummy (always normal) | Validation | 88.2% | 0.0% | 0.0% | 0.00 |
| TF-IDF + Multinomial Naive Bayes | Validation | 96.7% | 100.0% | 72.2% | 0.84 |
| TF-IDF + Complement Naive Bayes | Validation | 97.6% | 90.9% | 88.9% | 0.90 |
| **TF-IDF + Logistic Regression** | **Validation** | **97.6%** | **90.0%** | **90.0%** | **0.90** |

**Chosen: TF-IDF + Logistic Regression.** Multinomial NB never raises a false alarm
(100% precision) but misses 28% of spam. Complement NB and Logistic Regression are tied
on validation F1 to within one message, and Logistic Regression wins the tie-break: it
exposes a probability, so the precision/recall trade can be dialled with the decision
threshold instead of being fixed by the choice of model. At a 0.70 threshold it reaches
~95% precision on validation.

Final result on the held-out test split:

| Model | Split | Accuracy | Precision | Recall | F1 |
|---|---|---|---|---|---|
| Dummy (always normal) | Test | 88.4% | 0.0% | 0.0% | 0.00 |
| TF-IDF + Logistic Regression | Train | 99.5% | 96.3% | 99.5% | 0.98 |
| TF-IDF + Logistic Regression | **Test** | **98.6%** | **94.3%** | **93.3%** | **0.94** |

Confusion matrix, Logistic Regression on the test set (positive class = spam):

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal (676)** | 671 | 5 |
| **Actually spam (89)** | 6 | 83 |

**Why accuracy is not enough:** only 11.7% of messages are spam, so the Dummy model
reaches 88% accuracy while catching no spam at all. It is kept as a reference floor only
— its 0% precision and recall are the point. Models are judged on precision, recall, F1
and the confusion matrix.

All splits and confusion matrices: [`results/baseline_results.csv`](results/baseline_results.csv),
[`results/confusion_matrices.md`](results/confusion_matrices.md).

## How to run

```bash
pip install -r requirements.txt

# 1. (optional) rebuild the cleaned data and splits from the raw file
python src/prepare_data.py --uci data/raw/SMSSpamCollection --out data/processed --reports reports

# 2. train and compare the models; saves models/spam_classifier.joblib
python src/train_baseline.py

# 3. serve predictions (from the repository root)
pip install -r api/requirements.txt
uvicorn api.main:app --reload

# 4. run the tests
python -m pytest tests/ -q
```

Then, in a second terminal, the web page:

```bash
cd web && npm install && npm run dev
```

Open <http://localhost:5173>, paste an SMS and get *Spam / Not spam* with the probability.
Details: [`web/README.md`](web/README.md).

Then POST a message to the API:

```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H 'Content-Type: application/json' \
  -d '{"message": "Congratulations! You won a $1000 gift card. Call 08001234567 now"}'
```

```json
{"label": "spam", "is_spam": true, "spam_probability": 0.9614, "threshold": 0.5}
```

Full API reference, including how to change the decision threshold: [`api/README.md`](api/README.md).

### Messages in other languages

The classifier is trained on English SMS only, so a message in another language is
translated to English first and the translation is scored. Pass `language`:

```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H 'Content-Type: application/json' \
  -d '{"message": "Watsindiye amafaranga ibihumbi ijana! Hamagara 0788123456 ubu.", "language": "rw"}'
```

```json
{"label": "spam", "is_spam": true, "spam_probability": 0.9561, "threshold": 0.5,
 "source_language_name": "Kinyarwanda", "was_translated": true,
 "translated_text": "You have won one hundred thousand francs! Call 0788123456 now."}
```

`GET /languages` lists the twelve supported codes. The language is given, not detected:
`langdetect` reads Kinyarwanda as Swahili and Swahili as Indonesian, so auto-detection
would quietly translate from the wrong language for the two that matter most here.
Translation needs an internet connection; when it fails the API returns 502 rather than
scoring the message in the wrong language.

Or open [`notebooks/SMS_Spam_Baseline_All_in_One.ipynb`](notebooks/SMS_Spam_Baseline_All_in_One.ipynb) in Google Colab and click **Runtime → Run all**. It downloads the data, cleans it and trains both baselines by itself.

## Deploy with Docker

Two images, built and published by [`.github/workflows/ci.yml`](.github/workflows/ci.yml)
to the GitHub Container Registry on every push to `main` and every `v*` tag:

| Image | Contents | Published port |
| --- | --- | --- |
| `ghcr.io/udenis123/sms-spam-detection-api` | FastAPI, the trained pipeline, the cleaning rules | none |
| `ghcr.io/udenis123/sms-spam-detection-web` | the built SPA on nginx, which proxies `/api/` to the API | `80` |

**Only the web container is published.** The API has no host port: it is reachable
only over the compose network, through nginx. The browser therefore talks to one
origin and never sends a cross-origin request, and nothing but the page is exposed
to the internet.

The model is baked into the API image (`models/` is committed), so a container needs
no volume, no database and no training step to start answering.

### Run it on a server

```bash
# One-time: Docker needs to be able to read the packages.
echo "$GHCR_TOKEN" | docker login ghcr.io -u Udenis123 --password-stdin

curl -O https://raw.githubusercontent.com/Udenis123/sms-spam-detection/main/docker-compose.yml
cp example.env .env        # optional; every value has a working default

docker compose pull
docker compose up -d
```

The app is then on port 80. Settings live in `.env` next to `docker-compose.yml`
(see [`example.env`](example.env)): `WEB_PORT` moves the published port, `IMAGE_TAG`
pins a release instead of following `main`, `SPAM_THRESHOLD` moves the decision
cut-off. To update: `docker compose pull && docker compose up -d`.

`GHCR_TOKEN` is a GitHub personal access token with the `read:packages` scope, and
is only needed while the packages are private — make them public under the
repository's **Packages** settings and `docker login` can be skipped entirely.

### Build the same stack locally

```bash
docker compose up --build
```

Open <http://localhost>. Note that the API is deliberately unreachable at
`127.0.0.1:8000` here — that is the point of the layout. To hit it directly for
debugging, `docker compose exec web wget -qO- http://api:8000/health`.

## Project structure

```
sms-spam-detection/
├── data/
│   ├── raw/SMSSpamCollection          original dataset (never edited)
│   └── processed/                     cleaned data + train / val / test splits
├── models/
│   ├── spam_classifier.joblib         the fitted pipeline the API serves
│   └── model_card.json                what was selected, its metrics, library versions
├── api/                               FastAPI service (see api/README.md)
│   ├── main.py                        app and routes
│   ├── predictor.py                   loads the pipeline, returns predictions
│   ├── translation.py                 the supported languages, message → English
│   ├── schemas.py                     request / response contract
│   ├── config.py                      SPAM_* environment settings
│   └── Dockerfile                     serving image (built from the repo root)
├── web/                               React + Vite web page (see web/README.md)
│   ├── Dockerfile                     build the SPA, serve it on nginx
│   ├── nginx.conf                     static files + the /api/ proxy to the API
│   └── src/
│       ├── lib/                       globalFetch API client
│       ├── components/                background, score ring, shadcn primitives
│       ├── features/spam-check/       services, query hooks, UI for the checker
│       └── pages/                     SpamCheckerPage
├── notebooks/                         all-in-one Colab notebook
├── reports/data_quality_log.md        cleaning decisions with evidence
├── results/                           model metrics and confusion matrices
├── src/
│   ├── text_normalizer.py             the cleaning rules (shared by training and the API)
│   ├── prepare_data.py                cleaning and splitting
│   └── train_baseline.py              trains and compares the four models
├── tests/                             pytest suite
├── .github/workflows/ci.yml           tests, then images to ghcr.io
├── docker-compose.yml                 the deployment stack; only web is published
├── example.env                        compose settings, with defaults
└── requirements.txt
```

## Limitations

- The English data is from 2012, so modern scam types (fake parcel links, fake bank verification) are rare.
- Precision on test (94.3%) is just below our 95% target at the default 0.5 threshold. Raising the threshold to 0.70 reaches ~95% precision on validation, at the cost of recall.
- `normalize()` applies the URL rule before the e-mail rule, so `emailtoken` appears in only 1 of 5,097 cleaned messages. Training and serving share this behaviour, so predictions are consistent; fixing the order would require retraining.
- Non-English messages are scored through a machine translation, so the verdict is only as good as that translation. The API and the web page both report what was actually scored so this stays visible.

## Next steps

- Error analysis of the 6 missed spam and 5 false alarms on the test split
- Data dictionary for the 18 columns in the processed CSVs
- Try the nine engineered numeric features (`has_url`, `digit_count`, `upper_ratio`, ...) alongside the text
