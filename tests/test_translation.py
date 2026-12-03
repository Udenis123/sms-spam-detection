import pytest

from api import translation
from api.translation import LANGUAGES, LANGUAGES_BY_CODE, TranslationError, translate_to_english

KINYARWANDA_SPAM = "Watsindiye amafaranga ibihumbi ijana! Hamagara 0788123456 ubu."


class StubProvider:
    def __init__(self, result=None, error=None):
        self.result, self.error = result, error

    def translate(self, text: str) -> str:
        if self.error:
            raise self.error
        return self.result


def stub_providers(monkeypatch, *providers):
    monkeypatch.setattr(
        translation, "_providers",
        lambda language: iter([(f"stub{i}", p) for i, p in enumerate(providers)]),
    )


def test_english_is_passed_through_untouched():
    """No network call, and no round trip that could reword the message."""
    result = translate_to_english("Call me back later", "en")
    assert result.text == "Call me back later"
    assert result.was_translated is False
    assert result.language.code == "en"


def test_unsupported_language_is_rejected():
    with pytest.raises(TranslationError, match="not one of the supported languages"):
        translate_to_english("hello", "xx")


def test_translation_reports_the_source_language(monkeypatch):
    stub_providers(monkeypatch, StubProvider(result="You have won one hundred thousand francs!"))
    result = translate_to_english(KINYARWANDA_SPAM, "rw")
    assert result.was_translated is True
    assert result.language.name == "Kinyarwanda"
    assert result.text == "You have won one hundred thousand francs!"


def test_second_provider_is_tried_when_the_first_fails(monkeypatch):
    stub_providers(
        monkeypatch,
        StubProvider(error=RuntimeError("rate limited")),
        StubProvider(result="You have won a prize"),
    )
    assert translate_to_english(KINYARWANDA_SPAM, "rw").text == "You have won a prize"


def test_an_empty_translation_is_not_accepted(monkeypatch):
    """An empty string would be scored as a blank message instead of failing loudly."""
    stub_providers(monkeypatch, StubProvider(result="   "))
    with pytest.raises(TranslationError, match="Could not translate"):
        translate_to_english(KINYARWANDA_SPAM, "rw")


def test_all_providers_failing_raises(monkeypatch):
    stub_providers(monkeypatch, StubProvider(error=RuntimeError("no network")))
    with pytest.raises(TranslationError, match="internet connection"):
        translate_to_english(KINYARWANDA_SPAM, "rw")


def test_every_language_is_uniquely_coded():
    codes = [language.code for language in LANGUAGES]
    assert len(codes) == len(set(codes))
    assert LANGUAGES_BY_CODE["rw"].mymemory == "rw-RW"
