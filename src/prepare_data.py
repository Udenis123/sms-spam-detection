"""
SMS Spam Detection (English only) - Data Preparation
====================================================
Same Class-2 workflow as before: Load -> Inspect -> Clean -> Split -> Log.
One language (English), one format. The raw files are never changed.

Inputs (give one or both):
  --uci       UCI SMS Spam Collection: original TSV (label<TAB>message) or Kaggle spam.csv (v1, v2)
  --mendeley  Mendeley SMS Phishing dataset CSV (LABEL, TEXT) - optional, labels ham/spam/smishing

Usage:
  python src/prepare_data.py --uci data/raw/SMSSpamCollection --out data/processed --reports reports
"""
import argparse
import csv
import hashlib
import os
import urllib.request
import html
import json
import platform
import re
import unicodedata

import pandas as pd
import sklearn
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS
from sklearn.model_selection import train_test_split

ap = argparse.ArgumentParser()
ap.add_argument("--uci")
ap.add_argument("--mendeley")
ap.add_argument("--out", default="data/processed")
ap.add_argument("--reports", default="reports")
args = ap.parse_args()
SEED = 42
LOG = []


def log(issue, evidence, decision):
    LOG.append((issue, evidence, decision))
    print(f"[LOG] {issue}: {evidence} -> {decision}")


def pct(n, total):
    return f"{n:,} / {total:,} ({n / total * 100:.1f}%)"


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


# ------------------------------------------------------------------ 1. LOAD (same 3 columns for every source)
UCI_URL = "https://raw.githubusercontent.com/justmarkham/pycon-2016-tutorial/master/data/sms.tsv"  # mirror of UCI
if args.uci and not os.path.exists(args.uci):
    os.makedirs(os.path.dirname(args.uci) or ".", exist_ok=True)
    print(f"{args.uci} not found -> downloading the UCI SMS Spam Collection")
    urllib.request.urlretrieve(UCI_URL, args.uci)
os.makedirs(args.out, exist_ok=True)
os.makedirs(args.reports, exist_ok=True)
frames, raw_info = [], {}
if args.uci:
    with open(args.uci, "rb") as fh:
        head = fh.read(200)
    if b"\t" in head:                                    # original UCI file: label<TAB>message
        uci = pd.read_csv(args.uci, sep="\t", header=None, names=["label", "message"],
                          quoting=csv.QUOTE_NONE, keep_default_na=False, encoding="utf-8")
    else:                                                # Kaggle spam.csv: v1, v2 (+ empty columns)
        uci = pd.read_csv(args.uci, encoding="latin-1", keep_default_na=False)[["v1", "v2"]]
        uci.columns = ["label", "message"]
    uci["source"] = "uci_sms_spam_collection"
    frames.append(uci)
    raw_info["uci"] = {"file": args.uci, "rows": len(uci), "sha256": sha(args.uci)}
if args.mendeley:
    try:
        men = pd.read_csv(args.mendeley, keep_default_na=False, encoding="utf-8")
    except UnicodeDecodeError:
        men = pd.read_csv(args.mendeley, keep_default_na=False, encoding="latin-1")
    men.columns = [c.strip().upper() for c in men.columns]
    men = men[["LABEL", "TEXT"]].rename(columns={"LABEL": "label", "TEXT": "message"})
    men["source"] = "mendeley_sms_phishing"
    frames.append(men)
    raw_info["mendeley"] = {"file": args.mendeley, "rows": len(men), "sha256": sha(args.mendeley)}

df = pd.concat(frames, ignore_index=True)
df.insert(0, "id", range(1, len(df) + 1))
N0 = len(df)
print(f"Loaded {N0:,} rows from {list(raw_info)}")

# ------------------------------------------------------------------ 2. AUDIT (before any change)
audit = {"rows": N0, "missing_n": df.replace("", pd.NA).isna().sum().to_dict(),
         "exact_duplicate_rows": int(df.duplicated(subset=["label", "message"]).sum()),
         "label_counts": df["label"].value_counts().to_dict()}

# ------------------------------------------------------------------ 3. VALID LABELS -> 0 / 1
df["label_raw"] = df["label"].astype(str).str.strip().str.lower()
MAP = {"ham": 0, "spam": 1, "smishing": 1}
bad = ~df["label_raw"].isin(MAP)
log("Labels outside ham/spam/smishing", pct(bad.sum(), N0),
    "None found" if bad.sum() == 0 else "Rows removed (true label unknown)")
df = df[~bad].copy()
df["label"] = df["label_raw"].map(MAP).astype(int)
if (df["label_raw"] == "smishing").any():
    log("Three label names (ham / spam / smishing)", f"{(df['label_raw'] == 'smishing').sum():,} smishing rows",
        "smishing (SMS phishing) counted as spam = 1, so every source uses the same two labels")

# ------------------------------------------------------------------ 4. MISSING
empty = df["message"].astype(str).str.strip() == ""
log("Missing message text", pct(empty.sum(), len(df)), "None found" if empty.sum() == 0 else "Rows removed")
df = df[~empty]

# ------------------------------------------------------------------ 5. SAME FORMAT
def basic_clean(text):
    text = html.unescape(str(text))
    text = unicodedata.normalize("NFKC", text)
    text = (text.replace("’", "'").replace("‘", "'")
                .replace("“", '"').replace("”", '"'))
    return re.sub(r"\s+", " ", text).strip()


URL_RE = re.compile(r"(?:https?://\S+|www\.\S+|\b[a-z0-9-]+\.(?:com|net|org|co|uk|ly|info|biz|xyz|top|site|"
                    r"online|click|live|ac)(?:/\S*)?\b)", re.I)
EMAIL_RE = re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.]+\b")
MONEY_RE = re.compile(r"(?:£|\$|€|\brs\.?|\binr|\busd)\s?\d[\d,.]*(?:\s?(?:k|m))?"
                      r"|\d[\d,.]*\s?(?:usd|pounds?|dollars?|p\b|ppm\b|pence)", re.I)
PHONE_RE = re.compile(r"\+?\d[\d\s-]{7,}\d")
NUMBER_RE = re.compile(r"\d+")
PLACEHOLDER_RE = re.compile(r"&lt;#&gt;|<#>|&lt;decimal&gt;|<decimal>|&lt;time&gt;|<time>|&lt;url&gt;|<url>", re.I)


def normalize(text):
    t = PLACEHOLDER_RE.sub(" numtoken ", text).lower()
    t = URL_RE.sub(" urltoken ", t)
    t = EMAIL_RE.sub(" emailtoken ", t)
    t = MONEY_RE.sub(" moneytoken ", t)
    t = PHONE_RE.sub(" phonetoken ", t)
    t = NUMBER_RE.sub(" numtoken ", t)
    t = re.sub(r"[^a-z\s!?]", " ", t)
    t = re.sub(r"([!?])", r" \1 ", t)
    return re.sub(r"\s+", " ", t).strip()


KEEP = {"free", "call", "now", "not", "no", "your", "you", "please", "get", "back", "won", "win"}
STOP = set(ENGLISH_STOP_WORDS) - KEEP


def tokenize(text_clean):
    return [w for w in text_clean.split() if w not in STOP and (len(w) > 1 or w in "!?")]


df["message"] = df["message"].map(basic_clean)
df["text_clean"] = df["message"].map(normalize)
df["tokens"] = df["text_clean"].map(lambda s: " ".join(tokenize(s)))
log("Different writing formats (case, links, phone numbers, money, numbers, HTML codes like &lt;#&gt;)",
    f"links in {df['message'].str.contains(URL_RE).sum():,}, phone numbers in "
    f"{df['message'].str.contains(PHONE_RE).sum():,}, money in {df['message'].str.contains(MONEY_RE).sum():,} messages",
    "Lowercased; replaced with urltoken / phonetoken / moneytoken / numtoken / emailtoken; "
    "original kept in `message`")

empty2 = df["text_clean"].str.len() == 0
log("Messages with no words left after cleaning", pct(empty2.sum(), len(df)) +
    (f" e.g. {df.loc[empty2, 'message'].head(5).tolist()}" if empty2.any() else ""), "Removed")
df = df[~empty2]

# ------------------------------------------------------------------ 6. DUPLICATES & LABEL CONFLICTS
exact = df["message"].str.lower().duplicated()
log("Exact duplicate messages", pct(exact.sum(), len(df)), "Removed (kept first)")
df = df[~exact]

conflict = df.groupby("text_clean")["label"].transform("nunique") > 1
log("Same cleaned text labelled both spam and ham", pct(conflict.sum(), len(df)) +
    (f" e.g. {df.loc[conflict, 'message'].head(3).tolist()}" if conflict.any() else ""),
    "Removed (true label unknown)" if conflict.any() else "None found")
df = df[~conflict]

near = df["text_clean"].duplicated()
log("Near-duplicates (identical after cleaning, e.g. only a number differs)", pct(near.sum(), len(df)),
    "Removed (kept first) so no copy can be in both train and test")
df = df[~near].copy()

# ------------------------------------------------------------------ 7. SIMPLE NUMERIC FEATURES
m = df["message"]
df["char_length"] = m.str.len()
df["word_count"] = m.str.split().str.len()
df["has_url"] = m.str.contains(URL_RE).astype(int)
df["has_email"] = m.str.contains(EMAIL_RE).astype(int)
df["has_phone"] = m.str.contains(PHONE_RE).astype(int)
df["has_money"] = m.str.contains(MONEY_RE).astype(int)
df["digit_count"] = m.str.count(r"\d")
df["exclamation_count"] = m.str.count("!")
df["upper_ratio"] = (m.str.count(r"[A-Z]") / m.str.count(r"[A-Za-z]").replace(0, 1)).round(3)

# ------------------------------------------------------------------ 8. OUTLIERS (flag only)
q1, q3 = df["char_length"].quantile([0.25, 0.75])
iqr = q3 - q1
lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
df["length_outlier"] = (~df["char_length"].between(lo, hi)).astype(int)
log("Unusual message length (IQR rule)",
    f"fences [{max(lo, 0):.0f}, {hi:.0f}] characters; {pct(df['length_outlier'].sum(), len(df))} flagged; "
    f"longest {df['char_length'].max()}", "Flagged in `length_outlier`, not deleted (real SMS)")

df["label_name"] = df["label"].map({0: "ham", 1: "spam"})
log("Class imbalance", f"spam share {df['label'].mean():.1%}",
    "Kept; use precision / recall / F1 and class weights, never resample the test set")

# ------------------------------------------------------------------ 9. SPLIT 70 / 15 / 15 (stratified)
strat = df["source"] + "_" + df["label"].astype(str)
if strat.value_counts().min() < 10:            # a source too small to split by itself -> stratify by label only
    strat = df["label"].astype(str)
tr, tmp = train_test_split(df.index, test_size=0.30, stratify=strat, random_state=SEED)
va, te = train_test_split(tmp, test_size=0.50, stratify=strat.loc[tmp], random_state=SEED)
df["split"] = ""
df.loc[tr, "split"], df.loc[va, "split"], df.loc[te, "split"] = "train", "val", "test"
overlap = len(set(df.loc[df.split == "train", "text_clean"]) & set(df.loc[df.split == "test", "text_clean"]))
log("Leakage check: same cleaned text in train and test", str(overlap), "None (near-duplicates removed first)")

# ------------------------------------------------------------------ 10. SAVE
cols = ["id", "message", "text_clean", "tokens", "label", "label_name", "source", "char_length", "word_count",
        "has_url", "has_email", "has_phone", "has_money", "digit_count", "exclamation_count", "upper_ratio",
        "length_outlier", "split"]
df = df[cols].sort_values("id").reset_index(drop=True)
df.to_csv(f"{args.out}/sms_clean_english.csv", index=False, encoding="utf-8")
for s in ["train", "val", "test"]:
    df[df.split == s].drop(columns="split").to_csv(f"{args.out}/{s}.csv", index=False, encoding="utf-8")
summary = pd.crosstab(df["split"], df["label_name"], margins=True)
json.dump({"raw": raw_info, "seed": SEED, "rows_raw": N0, "rows_clean": len(df), "audit": audit,
           "python": platform.python_version(), "pandas": pd.__version__, "sklearn": sklearn.__version__},
          open(f"{args.reports}/prep_metadata.json", "w"), indent=2, default=str)
with open(f"{args.reports}/data_quality_log.md", "w", encoding="utf-8") as f:
    f.write("# Data-Quality Log: SMS Spam Detection (English)\n\n")
    for k, v in raw_info.items():
        f.write(f"- Raw file ({k}): `{v['file']}`, {v['rows']:,} rows, SHA-256 `{v['sha256']}` (unchanged)\n")
    f.write(f"- Random seed {SEED}; Python {platform.python_version()}, pandas {pd.__version__}, "
            f"scikit-learn {sklearn.__version__}\n")
    f.write(f"- **Rows before cleaning: {N0:,} -> after cleaning: {len(df):,}**\n\n")
    f.write("| # | Issue | Evidence | Decision |\n|---|---|---|---|\n")
    for i, (a, b, c) in enumerate(LOG, 1):
        f.write(f"| {i} | {a} | {str(b).replace('|', '/')} | {c} |\n")
    f.write("\n## Final split\n\n```\n" + summary.to_string() + "\n```\n")
print("\n" + summary.to_string())
print(f"Rows: {N0:,} -> {len(df):,}")
