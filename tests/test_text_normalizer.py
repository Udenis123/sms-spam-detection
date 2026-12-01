import pandas as pd
import pytest

from src.text_normalizer import clean_message

TRAIN_CSV = "data/processed/train.csv"


@pytest.mark.parametrize("raw, expected_token", [
    ("Win cash at http://bit.ly/x now", "urltoken"),
    ("You won $1000 today", "moneytoken"),
    ("Call 08001234567 to claim", "phonetoken"),
    ("Meet me at 7", "numtoken"),
])
def test_placeholders_replace_variable_parts(raw, expected_token):
    assert expected_token in clean_message(raw).split()


def test_url_rule_wins_over_the_email_rule():
    """Known behaviour, not a defect to fix here: normalize() applies URL_RE before
    EMAIL_RE, so the domain of an address is replaced first and `emailtoken` rarely
    appears (1 of 5,097 cleaned messages). Training and serving share this behaviour,
    so predictions stay consistent; changing the order would invalidate the saved model."""
    assert clean_message("Mail me at bob.smith@example.com") == "mail me at bob smith urltoken"


def test_punctuation_is_separated_into_its_own_token():
    """The model learned "!" as a standalone token; serving must produce it the same way."""
    assert clean_message("FREE!!") == "free ! !"


def test_cleaning_reproduces_the_training_data():
    """Guards against training-serving skew: the API must clean exactly as the pipeline did."""
    train = pd.read_csv(TRAIN_CSV, keep_default_na=False)
    rebuilt = train["message"].map(clean_message)
    assert (rebuilt == train["text_clean"]).all()
