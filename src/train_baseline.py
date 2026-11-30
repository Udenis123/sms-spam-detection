"""
Train and evaluate the two baseline models (Lecture 3):
  1. Dummy model  - always predicts the most common class (normal)
  2. TF-IDF + Logistic Regression

Both are trained on data/processed/train.csv and evaluated on train, val and test.
Outputs:
  results/baseline_results.csv       accuracy, precision, recall, F1 + confusion matrix counts
  results/confusion_matrices.md      the confusion matrices as tables
  models/baseline_logreg.joblib      the fitted Logistic Regression pipeline

Usage:  python src/train_baseline.py
"""
import os

import joblib
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.pipeline import Pipeline

DATA = "data/processed"
os.makedirs("results", exist_ok=True)
os.makedirs("models", exist_ok=True)

splits = {s: pd.read_csv(f"{DATA}/{s}.csv", keep_default_na=False) for s in ["train", "val", "test"]}
X_train, y_train = splits["train"]["text_clean"], splits["train"]["label"]

models = {
    "Dummy (always normal)": DummyClassifier(strategy="most_frequent"),
    "TF-IDF + Logistic Regression": Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True)),
        ("model", LogisticRegression(max_iter=1000, class_weight="balanced")),
    ]),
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
joblib.dump(models["TF-IDF + Logistic Regression"], "models/baseline_logreg.joblib")
print(results.to_string(index=False))
