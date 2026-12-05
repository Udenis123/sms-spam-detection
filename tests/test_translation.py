import time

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
        lambda language: iter([(f"stub{i}", lambda p=p: p) for i, p in enumerate(providers)]),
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


def test_a_provider_that_cannot_be_built_is_skipped(monkeypatch):
    """Google offers no Kirundi. Its refusal must not cost us the provider that does."""
    def boom():
        raise ValueError("No support for the provided language")

    monkeypatch.setattr(
        translation, "_providers",
        lambda language: iter([("unbuildable", boom),
                               ("working", lambda: StubProvider(result="You have won a prize"))]),
    )
    assert translate_to_english(KINYARWANDA_SPAM, "rw").text == "You have won a prize"


def test_all_providers_failing_raises(monkeypatch):
    stub_providers(monkeypatch, StubProvider(error=RuntimeError("no network")))
    with pytest.raises(TranslationError, match="internet connection"):
        translate_to_english(KINYARWANDA_SPAM, "rw")


def test_every_language_is_uniquely_coded():
    codes = [language.code for language in LANGUAGES]
    assert len(codes) == len(set(codes))
    assert LANGUAGES_BY_CODE["rw"].mymemory == "rw-RW"


class HangingProvider:
    """Stands in for a throttled provider that accepts the connection and never answers."""

    def translate(self, text: str) -> str:
        time.sleep(30)
        raise AssertionError("should have been abandoned long before this")


def test_a_hanging_provider_is_abandoned_and_the_next_one_is_tried(monkeypatch):
    """deep-translator passes no timeout to requests, so without a deadline this hangs forever."""
    monkeypatch.setattr(translation, "PROVIDER_TIMEOUT_SECONDS", 0.2)
    stub_providers(monkeypatch, HangingProvider(), StubProvider(result="the fallback answer"))

    started = time.monotonic()
    result = translate_to_english(KINYARWANDA_SPAM, "rw")

    assert result.text == "the fallback answer"
    assert time.monotonic() - started < 5, "the deadline did not fire"


def test_every_provider_hanging_reports_the_timeout(monkeypatch):
    monkeypatch.setattr(translation, "PROVIDER_TIMEOUT_SECONDS", 0.2)
    stub_providers(monkeypatch, HangingProvider(), HangingProvider())

    with pytest.raises(TranslationError) as raised:
        translate_to_english(KINYARWANDA_SPAM, "rw")
    assert "no answer in" in str(raised.value)
