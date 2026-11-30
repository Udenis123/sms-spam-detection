# SMS Spam Detection (English)

A machine-learning project that classifies SMS messages as **spam** or **normal (ham)**.
Built during the two-week *Advanced Applied Artificial Intelligence* training.

**Current stage:** data cleaned and baseline models trained (Week 1).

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

## Baseline results

Both models are trained on `train.csv` only. The test set is used once for the final result.

| Model | Split | Accuracy | Precision | Recall | F1 |
|---|---|---|---|---|---|
| Dummy (always normal) | Test | 88.4% | 0.0% | 0.0% | 0.00 |
| TF-IDF + Logistic Regression | Train | 99.5% | 96.3% | 99.5% | 0.98 |
| TF-IDF + Logistic Regression | Validation | 97.6% | 90.0% | 90.0% | 0.90 |
| TF-IDF + Logistic Regression | **Test** | **98.6%** | **94.3%** | **93.3%** | **0.94** |

Confusion matrix, Logistic Regression on the test set (positive class = spam):

| | Predicted normal | Predicted spam |
|---|---|---|
| **Actually normal (676)** | 671 | 5 |
| **Actually spam (89)** | 6 | 83 |

**Why accuracy is not enough:** only 11.7% of messages are spam, so the Dummy model reaches 88% accuracy while catching no spam at all. We therefore judge models on precision, recall, F1 and the confusion matrix.

All splits and confusion matrices: [`results/baseline_results.csv`](results/baseline_results.csv), [`results/confusion_matrices.md`](results/confusion_matrices.md).

## How to run

```bash
pip install -r requirements.txt

# 1. (optional) rebuild the cleaned data and splits from the raw file
python src/prepare_data.py --uci data/raw/SMSSpamCollection --out data/processed --reports reports

# 2. train and evaluate the baseline models
python src/train_baseline.py
```

Or open [`notebooks/SMS_Spam_Baseline_All_in_One.ipynb`](notebooks/SMS_Spam_Baseline_All_in_One.ipynb) in Google Colab and click **Runtime → Run all**. It downloads the data, cleans it and trains both baselines by itself.

## Project structure

```
sms-spam-detection/
├── data/
│   ├── raw/SMSSpamCollection          original dataset (never edited)
│   └── processed/                     cleaned data + train / val / test splits
├── notebooks/                         all-in-one Colab notebook
├── reports/data_quality_log.md        cleaning decisions with evidence
├── results/                           baseline metrics and confusion matrices
├── src/
│   ├── prepare_data.py                cleaning and splitting
│   └── train_baseline.py              Dummy + Logistic Regression baselines
└── requirements.txt
```

## Limitations

- The English data is from 2012, so modern scam types (fake parcel links, fake bank verification) are rare.
- Precision on test (94.3%) is just below our 95% target.

## Next steps

- Compare more models and tune them on the validation set
- Error analysis of missed spam and false alarms
- Web page: paste an SMS and get *Spam / Not spam* with a confidence score
