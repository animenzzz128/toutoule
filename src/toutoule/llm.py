"""Where model calls go: straight to Anthropic, or through OpenRouter (D-018).

Callers always name Claude's own model ids (claude-haiku-4-5). Those ids are what the
extraction cache, the eval runs and the demo records store, so a run made through OpenRouter
stays comparable with one made directly. Only the request sent to OpenRouter uses
OpenRouter's name for the model.
"""

import re
from typing import Any

from anthropic import Anthropic

from toutoule.config import MISSING_KEY, ConfigError, Settings

OPENROUTER_BASE_URL = "https://openrouter.ai/api"

# Every call is served by Anthropic itself: OpenRouter guarantees its Anthropic-format
# endpoint only there, some other hosts of the same model ignore structured output, and a
# run should not switch host part-way. require_parameters: refuse rather than drop a setting.
OPENROUTER_PROVIDER: dict[str, Any] = {"only": ["anthropic"], "require_parameters": True}


def openrouter_model(model: str) -> str:
    """claude-haiku-4-5 -> anthropic/claude-haiku-4.5: OpenRouter writes the version with a dot."""
    if "/" in model:
        return model
    return "anthropic/" + re.sub(r"-(\d+)-(\d+)$", r"-\1.\2", model)


class OpenRouterClient:
    """The Anthropic SDK pointed at OpenRouter, with the same .messages.create(...) shape."""

    def __init__(self, api_key: str, **options: Any) -> None:
        # auth_token sends the key as "Authorization: Bearer", which OpenRouter expects. Passing
        # a credential explicitly also stops the SDK from reading ANTHROPIC_API_KEY from the
        # environment, so an Anthropic key is never sent to OpenRouter.
        self._inner = Anthropic(auth_token=api_key, base_url=OPENROUTER_BASE_URL, **options)
        self.messages = self  # so client.messages.create(...) lands on create below

    def create(self, **kwargs: Any) -> Any:
        kwargs["model"] = openrouter_model(kwargs["model"])
        kwargs["extra_body"] = {**kwargs.get("extra_body", {}), "provider": OPENROUTER_PROVIDER}
        return self._inner.messages.create(**kwargs)


def build_client(settings: Settings) -> Anthropic | OpenRouterClient:
    """OpenRouter when OPENROUTER_API_KEY is set, otherwise Anthropic directly."""
    if settings.openrouter_api_key is not None:
        return OpenRouterClient(settings.openrouter_api_key.get_secret_value())
    if settings.anthropic_api_key is None:
        raise ConfigError(MISSING_KEY)
    return Anthropic(api_key=settings.anthropic_api_key.get_secret_value())
