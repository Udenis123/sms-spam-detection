"""
Train and compare the candidate models (Lecture 3 baseline + Lecture 4 comparison):
  1. Dummy model  - always predicts the most common class (normal); reference floor only
  2. TF-IDF + Multinomial Naive Bayes
  3. TF-IDF + Complement Naive Bayes   (variant designed for imbalanced text)
  4. TF-IDF + Logistic Regression

All are trained on data/processed/train.csv and evaluated on train, val and test.
The model to ship is chosen on the VALIDATION split only; test is reported for the
final write-up and never used to choose.

Outputs:
  results/baseline_results.csv       accuracy, precision, recall, F1 + confusion matrix counts
  results/confusion_matrices.md      the confusion matrices as tables
  models/spam_classifier.joblib      the fitted pipeline selected on validation (served by api/)
  models/model_card.json             what was selected, its metrics and the library versions

Usage:  python src/train_baseline.py
"""
import json
import os
import platform
from datetime import datetime, timezone

import joblib
import pandas as pd
import sklearn
from sklearn.base import BaseEstimator
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.naive_bayes import ComplementNB, MultinomialNB
from sklearn.pipeline import Pipeline

DATA = "data/processed"
MODEL_PATH = "models/spam_classifier.joblib"
CARD_PATH = "models/model_card.json"
REFERENCE_MODEL = "Dummy (always normal)"
SELECTION_SPLIT = "val"
SELECTION_METRIC = "f1"
DEFAULT_THRESHOLD = 0.5

os.makedirs("results", exist_ok=True)
os.makedirs("models", exist_ok=True)

splits = {s: pd.read_csv(f"{DATA}/{s}.csv", keep_default_na=False) for s in ["train", "val", "test"]}
X_train, y_train = splits["train"]["text_clean"], splits["train"]["label"]


def tfidf_pipeline(estimator: BaseEstimator) -> Pipeline:
    """Same vectoriser for every candidate, so the comparison isolates the classifier."""
    return Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True)),
        ("model", estimator),
    ])


models = {
    REFERENCE_MODEL: DummyClassifier(strategy="most_frequent"),
    "TF-IDF + Multinomial Naive Bayes": tfidf_pipeline(MultinomialNB()),
    "TF-IDF + Complement Naive Bayes": tfidf_pipeline(ComplementNB()),
    "TF-IDF + Logistic Regression": tfidf_pipeline(
        LogisticRegression(max_iter=1000, class_weight="balanced")
    ),
}

rows, md = [], ["# Confusion matrices (positive class = spam)\n"]
for name, model in models.items():
    model.fit(X_train, y_train)                      # learn from TRAIN only
    for split, df in splits.items():
        y, p = df["label"], model.predict(df["text_clean"])
        tn, fp, fn, tp = confusion_matrix(y, p, labels=[0, 1]).ravel()
        rows.append({"model": name, "split": split, "messages": len(df),
                     "accuracy": round(accuracy_score(y, p), 3),
                     "precision": round(precision_score(y, p, zero_division=0), 3),
                     "recall": round(recall_score(y, p, zero_division=0), 3),
                     "f1": round(f1_score(y, p, zero_division=0), 3),
                     "TN": tn, "FP": fp, "FN": fn, "TP": tp})
        md += [f"\n## {name} - {split} ({len(df)} messages)\n",
               "| | Predicted normal | Predicted spam |", "|---|---|---|",
               f"| **Actually normal** | TN = {tn} | FP = {fp} |",
               f"| **Actually spam** | FN = {fn} | TP = {tp} |"]

results = pd.DataFrame(rows)
results.to_csv("results/baseline_results.csv", index=False)
open("results/confusion_matrices.md", "w").write("\n".join(md) + "\n")

candidates = results[(results.split == SELECTION_SPLIT) & (results.model != REFERENCE_MODEL)]
best = candidates.loc[candidates[SELECTION_METRIC].idxmax(), "model"]
joblib.dump(models[best], MODEL_PATH)

metric_cols = ["accuracy", "precision", "recall", "f1", "TN", "FP", "FN", "TP"]
card = {
    "model_name": best,
    "selected_on": {"split": SELECTION_SPLIT, "metric": SELECTION_METRIC},
    "default_threshold": DEFAULT_THRESHOLD,
    "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    "training_rows": len(splits["train"]),
    "versions": {"python": platform.python_version(), "pandas": pd.__version__,
                 "scikit-learn": sklearn.__version__},
    "metrics": {r["split"]: {c: float(r[c]) if c in ("accuracy", "precision", "recall", "f1") else int(r[c])
                             for c in metric_cols}
                for r in rows if r["model"] == best},
}
json.dump(card, open(CARD_PATH, "w"), indent=2)

print(results.to_string(index=False))
print(f"\nSelected on {SELECTION_SPLIT} {SELECTION_METRIC}: {best}")
print(candidates[["model", "accuracy", "precision", "recall", "f1"]].to_string(index=False))
