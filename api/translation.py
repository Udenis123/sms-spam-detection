"""
Translate a message into English before the model sees it.

The classifier was trained on English SMS only, so a message in any other language has
to be translated first. Language is chosen explicitly rather than detected: langdetect
reads Kinyarwanda as Swahili and Swahili as Indonesian, so auto-detection would quietly
translate from the wrong language for the two that matter most here.
"""
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FutureTimeout
from dataclasses import dataclass

from deep_translator import GoogleTranslator, MyMemoryTranslator

ENGLISH = "en"
MYMEMORY_TARGET = "en-US"

# deep-translator calls requests.get() without a timeout, so a throttled provider can
# hang the request forever and leave the page saying "Analysing…" with no way out.
# Each attempt gets a deadline of its own; a provider that misses it counts as failed
# and the next one is tried.
PROVIDER_TIMEOUT_SECONDS = 8.0
_POOL = ThreadPoolExecutor(max_workers=4, thread_name_prefix="translate")


@dataclass(frozen=True)
class Language:
    code: str
    name: str
    native_name: str
    mymemory: str


# Curated rather than exhaustive: the languages an SMS user here is likely to write in.
LANGUAGES: tuple[Language, ...] = (
    Language(ENGLISH, "English", "English", "en-US"),
    Language("rw", "Kinyarwanda", "Ikinyarwanda", "rw-RW"),
    Language("fr", "French", "Français", "fr-FR"),
    Language("sw", "Swahili", "Kiswahili", "sw-KE"),
    Language("rn", "Kirundi", "Ikirundi", "rn-BI"),
    Language("lg", "Luganda", "Luganda", "lg-UG"),
    Language("es", "Spanish", "Español", "es-ES"),
    Language("pt", "Portuguese", "Português", "pt-PT"),
    Language("ar", "Arabic", "العربية", "ar-SA"),
    Language("de", "German", "Deutsch", "de-DE"),
    Language("zh", "Chinese (Simplified)", "简体中文", "zh-CN"),
    Language("hi", "Hindi", "हिन्दी", "hi-IN"),
)

LANGUAGES_BY_CODE: dict[str, Language] = {language.code: language for language in LANGUAGES}


class TranslationError(RuntimeError):
    """The message could not be translated, so it must not be scored."""


@dataclass(frozen=True)
class TranslationResult:
    text: str
    language: Language
    was_translated: bool


def _providers(language: Language):
    """
    MyMemory first: Google's free endpoint rejects most requests as rate-limited.

    Factories rather than instances. deep-translator validates the language code in
    the constructor and raises for one it does not offer — Google has no Kirundi, and
    wants zh-CN where we hold zh. Built eagerly here, that refusal would escape the
    loop below as a 500 and take the other provider down with it, even though the
    other one can serve the language perfectly well.
    """
    yield "MyMemory", lambda: MyMemoryTranslator(source=language.mymemory, target=MYMEMORY_TARGET)
    yield "Google", lambda: GoogleTranslator(source=language.code, target=ENGLISH)


def translate_to_english(text: str, language_code: str) -> TranslationResult:
    """Return the English text to score. English input is passed through untouched."""
    language = LANGUAGES_BY_CODE.get(language_code)
    if language is None:
        raise TranslationError(f"'{language_code}' is not one of the supported languages.")
    if language.code == ENGLISH:
        return TranslationResult(text=text, language=language, was_translated=False)

    failures = []
    for name, build_provider in _providers(language):
        try:
            translated = _POOL.submit(build_provider().translate, text).result(PROVIDER_TIMEOUT_SECONDS)
        except FutureTimeout:
            failures.append(f"{name}: no answer in {PROVIDER_TIMEOUT_SECONDS:.0f}s")
            continue
        except Exception as cause:
            failures.append(f"{name}: {type(cause).__name__}")
            continue
        if translated and translated.strip():
            return TranslationResult(text=translated.strip(), language=language, was_translated=True)
        failures.append(f"{name}: empty response")

    raise TranslationError(
        f"Could not translate from {language.name}. Tried {', '.join(failures)}. "
        "Translation needs an internet connection."
    )
