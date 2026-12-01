"""
The one definition of how an SMS message is cleaned.

Both the training pipeline (src/prepare_data.py) and the serving API (api/) import
from here. If the API cleaned messages its own way, the model would be asked to
score text in a format it never saw during training (training-serving skew), and
tokens such as "!" could never match the learned vocabulary.
"""
import html
import re
import unicodedata

from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

URL_RE = re.compile(r"(?:https?://\S+|www\.\S+|\b[a-z0-9-]+\.(?:com|net|org|co|uk|ly|info|biz|xyz|top|site|"
                    r"online|click|live|ac)(?:/\S*)?\b)", re.I)
EMAIL_RE = re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.]+\b")
MONEY_RE = re.compile(r"(?:£|\$|€|\brs\.?|\binr|\busd)\s?\d[\d,.]*(?:\s?(?:k|m))?"
                      r"|\d[\d,.]*\s?(?:usd|pounds?|dollars?|p\b|ppm\b|pence)", re.I)
PHONE_RE = re.compile(r"\+?\d[\d\s-]{7,}\d")
NUMBER_RE = re.compile(r"\d+")
PLACEHOLDER_RE = re.compile(r"&lt;#&gt;|<#>|&lt;decimal&gt;|<decimal>|&lt;time&gt;|<time>|&lt;url&gt;|<url>", re.I)

# Stopwords are removed except the words that carry the spam signal.
KEEP = {"free", "call", "now", "not", "no", "your", "you", "please", "get", "back", "won", "win"}
STOP = set(ENGLISH_STOP_WORDS) - KEEP


def basic_clean(text: str) -> str:
    """Put every message in the same character format, without changing its words."""
    text = html.unescape(str(text))
    text = unicodedata.normalize("NFKC", text)
    text = (text.replace("’", "'").replace("‘", "'")
                .replace("“", '"').replace("”", '"'))
    return re.sub(r"\s+", " ", text).strip()


def normalize(text: str) -> str:
    """Lowercase and replace links, e-mails, money, phone numbers and digits with tokens."""
    t = PLACEHOLDER_RE.sub(" numtoken ", text).lower()
    t = URL_RE.sub(" urltoken ", t)
    t = EMAIL_RE.sub(" emailtoken ", t)
    t = MONEY_RE.sub(" moneytoken ", t)
    t = PHONE_RE.sub(" phonetoken ", t)
    t = NUMBER_RE.sub(" numtoken ", t)
    t = re.sub(r"[^a-z\s!?]", " ", t)
    t = re.sub(r"([!?])", r" \1 ", t)
    return re.sub(r"\s+", " ", t).strip()


def tokenize(text_clean: str) -> list[str]:
    return [w for w in text_clean.split() if w not in STOP and (len(w) > 1 or w in "!?")]


def clean_message(text: str) -> str:
    """basic_clean + normalize: the exact text the model was trained on. Use this when serving."""
    return normalize(basic_clean(text))
