"""Model calls through OpenRouter carry the right key, model name and host choice (D-018).

No network: the SDK is given a mock transport, which answers in place of OpenRouter and keeps
the request so the test can read exactly what would have been sent.
"""

import json

import httpx2
import pytest
from anthropic import Anthropic, DefaultHttpxClient

from toutoule import llm
from toutoule.config import ConfigError, Settings

REPLY = {
    "id": "msg_test",
    "type": "message",
    "role": "assistant",
    "model": "claude-haiku-4-5",
    "content": [{"type": "text", "text": "ok"}],
    "stop_reason": "end_turn",
    "stop_sequence": None,
    "usage": {"input_tokens": 3, "output_tokens": 1},
}


def make_settings(**keys: str) -> Settings:
    return Settings(_env_file=None, database_url="sqlite:///:memory:", match_threshold=65, **keys)


@pytest.mark.parametrize(
    ("ours", "theirs"),
    [
        ("claude-haiku-4-5", "anthropic/claude-haiku-4.5"),
        ("claude-sonnet-5-5", "anthropic/claude-sonnet-5.5"),
        ("claude-opus-5", "anthropic/claude-opus-5"),
        ("anthropic/claude-haiku-5.5", "anthropic/claude-haiku-5.5"),
    ],
)
def test_model_ids_become_openrouter_names(ours: str, theirs: str) -> None:
    assert llm.openrouter_model(ours) == theirs


def test_a_call_carries_the_openrouter_key_name_and_host_and_never_the_anthropic_key(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("ANTHROPIC_API_KEY", "sk-ant-must-not-leave")
    sent: list[httpx2.Request] = []

    def answer(request: httpx2.Request) -> httpx2.Response:
        sent.append(request)
        return httpx2.Response(200, json=REPLY)

    transport = DefaultHttpxClient(transport=httpx2.MockTransport(answer))
    client = llm.OpenRouterClient("sk-or-fake", http_client=transport)
    response = client.messages.create(
        model="claude-haiku-4-5", max_tokens=16, messages=[{"role": "user", "content": "hi"}]
    )

    (request,) = sent
    assert str(request.url) == "https://openrouter.ai/api/v1/messages"
    assert request.headers["authorization"] == "Bearer sk-or-fake"
    assert "sk-ant-must-not-leave" not in str(request.headers)
    body = json.loads(request.content)
    assert body["model"] == "anthropic/claude-haiku-4.5"
    assert body["provider"] == {"only": ["anthropic"], "require_parameters": True}
    assert response.usage.input_tokens == 3  # token logging keeps working


def test_the_openrouter_key_wins_and_without_it_calls_go_to_anthropic() -> None:
    both = make_settings(anthropic_api_key="sk-ant-fake", openrouter_api_key="sk-or-fake")
    assert isinstance(llm.build_client(both), llm.OpenRouterClient)
    assert isinstance(llm.build_client(make_settings(anthropic_api_key="sk-ant-fake")), Anthropic)


def test_no_key_at_all_is_a_config_error() -> None:
    with pytest.raises(ConfigError, match="OPENROUTER_API_KEY is missing"):
        llm.build_client(make_settings())
