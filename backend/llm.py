"""Provider-neutral structured generation.

LLM_PROVIDER picks the first provider to try: gemini, groq or anthropic.
Any other provider that has a key is used automatically as a fallback when the first one is slow or fails.
"""

import json
import logging
import os
from urllib.parse import quote

import httpx
from fastapi import HTTPException
from pydantic import BaseModel

logger = logging.getLogger("evolved.llm")


class AIUnavailable(HTTPException):
    pass


KEYS = {"gemini": "GEMINI_API_KEY", "groq": "GROQ_API_KEY", "anthropic": "ANTHROPIC_API_KEY"}
NAMES = {"gemini": "Gemini", "groq": "Groq", "anthropic": "Claude"}
TIMEOUT = float(os.getenv("AI_TIMEOUT_SECONDS", "45"))


def provider() -> str:
    return os.getenv("LLM_PROVIDER", "gemini").strip().lower()


def chain() -> list[str]:
    """Providers with a key, the configured one first."""
    first = provider()
    order = [first] + [p for p in KEYS if p != first]
    return [p for p in order if p in KEYS and os.getenv(KEYS[p], "").strip()]


def live() -> bool:
    """True when demo mode is off and at least one provider has a key."""
    if os.getenv("DEMO_MODE", "true").lower() == "true":
        return False
    return bool(chain())


def _redact(text: str) -> str:
    for name in KEYS.values():
        value = os.getenv(name, "")
        if value:
            text = text.replace(value, "[redacted]")
    return text


KEEP = {"type", "description", "properties", "required", "items", "enum", "minItems", "maxItems", "minimum", "maximum"}


def flat_schema(schema: type[BaseModel]) -> dict:
    """Inline $refs and keep only widely supported JSON Schema keywords."""
    raw = schema.model_json_schema()
    defs = raw.get("$defs", {})

    def walk(node):
        if isinstance(node, dict):
            if "$ref" in node:
                return walk(defs[node["$ref"].split("/")[-1]])
            if "anyOf" in node:
                options = [o for o in node["anyOf"] if o.get("type") != "null"]
                if len(options) == 1:
                    return walk({**options[0], **{k: v for k, v in node.items() if k not in ("anyOf", "default")}})
            if "allOf" in node and len(node["allOf"]) == 1:
                merged = {**walk(node["allOf"][0]), **{k: v for k, v in node.items() if k != "allOf"}}
                return walk(merged)
            out = {}
            for k, v in node.items():
                if k == "properties":
                    out[k] = {name: walk(sub) for name, sub in v.items()}
                elif k in KEEP:
                    out[k] = walk(v)
            if out.get("type") == "object" and "properties" in out:
                out["required"] = list(out["properties"].keys())
            return out
        if isinstance(node, list):
            return [walk(x) for x in node]
        return node

    return walk(raw)


def _gemini(instruction: str, payload: dict, schema: type[BaseModel], max_tokens: int) -> str:
    """Try the configured model, then a backup model when the first is busy (503/500) or rate-limited."""
    models = [os.getenv("LLM_MODEL", "gemini-3.5-flash-lite"), os.getenv("GEMINI_BACKUP_MODEL", "gemini-3-flash-preview")]
    for i, model in enumerate(dict.fromkeys(m for m in models if m)):
        try:
            # The backup is a thinking model: keep thinking light and leave room so the JSON is never cut short.
            backup = i > 0
            return _gemini_model(model, instruction, payload, schema, max_tokens * 2 if backup else max_tokens, "low" if backup else None)
        except httpx.HTTPStatusError as exc:
            if exc.response.status_code not in (429, 500, 503) or i == len(models) - 1:
                raise
            logger.warning("Gemini %s busy (%s); trying %s.", model, exc.response.status_code, models[-1])
    raise AIUnavailable(503, "Gemini couldn't answer right now. Try again.")


def _gemini_model(model: str, instruction: str, payload: dict, schema: type[BaseModel], max_tokens: int, think: str | None = None) -> str:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    model = quote(model, safe="")
    shape = flat_schema(schema)
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    body = {
        "systemInstruction": {"parts": [{"text": instruction}]},
        "contents": [{"role": "user", "parts": [{"text": json.dumps(payload, ensure_ascii=False)}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseJsonSchema": shape,
            "maxOutputTokens": max_tokens,
            "temperature": 0.7,
        },
    }
    if think:
        body["generationConfig"]["thinkingConfig"] = {"thinkingLevel": think}
    resp = httpx.post(url, headers={"x-goog-api-key": key}, timeout=TIMEOUT, json=body)
    if resp.status_code == 400 and "responseJsonSchema" in body["generationConfig"]:
        # Some models/API versions reject the schema field: describe the shape in the prompt instead.
        logger.warning("Gemini rejected the response schema; retrying with the schema in the prompt.")
        del body["generationConfig"]["responseJsonSchema"]
        body["systemInstruction"]["parts"][0]["text"] = (
            instruction + "\n\nReturn only a JSON object that matches this JSON Schema exactly:\n" + json.dumps(shape)
        )
        resp = httpx.post(url, headers={"x-goog-api-key": key}, timeout=TIMEOUT, json=body)
    resp.raise_for_status()
    data = resp.json()
    parts = data["candidates"][0]["content"]["parts"]
    text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
    return text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()


def _groq(instruction: str, payload: dict, schema: type[BaseModel], max_tokens: int) -> str:
    key = os.getenv("GROQ_API_KEY", "").strip()
    model = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
    body = {
        "model": model,
        "max_tokens": max_tokens,
        "temperature": 0.6,
        "response_format": {"type": "json_schema", "json_schema": {"name": schema.__name__, "strict": False, "schema": flat_schema(schema)}},
        "messages": [
            {"role": "system", "content": instruction},
            {"role": "user", "content": json.dumps(payload, ensure_ascii=False)},
        ],
    }
    url = "https://api.groq.com/openai/v1/chat/completions"
    resp = httpx.post(url, headers={"Authorization": f"Bearer {key}"}, timeout=TIMEOUT, json=body)
    if resp.status_code == 400 and "json" in resp.text.lower():
        # "Failed to generate JSON": Groq's schema check is strict and fails now and then. Retry once in plain
        # JSON mode with the shape described in the prompt; the answer is still validated against the schema below.
        logger.warning("Groq JSON check failed; retrying in plain JSON mode.")
        body["response_format"] = {"type": "json_object"}
        body["temperature"] = 0.4
        body["messages"][0]["content"] = (instruction + "\n\nReturn only a JSON object that matches this JSON Schema exactly:\n"
                                          + json.dumps(flat_schema(schema)))
        resp = httpx.post(url, headers={"Authorization": f"Bearer {key}"}, timeout=TIMEOUT, json=body)
    resp.raise_for_status()
    text = resp.json()["choices"][0]["message"]["content"] or ""
    return text.strip().removeprefix("```json").removeprefix("```").removesuffix("```").strip()


def _anthropic(instruction: str, payload: dict, schema: type[BaseModel], max_tokens: int) -> str:
    key = os.getenv("ANTHROPIC_API_KEY", "").strip()
    model = os.getenv("CLAUDE_MODEL", "claude-haiku-5-5")
    resp = httpx.post(
        "https://api.anthropic.com/v1/messages",
        headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
        timeout=TIMEOUT,
        json={
            "model": model,
            "max_tokens": max_tokens,
            "system": instruction,
            "tools": [{
                "name": "emit",
                "description": "Return the result in the required structure.",
                "input_schema": flat_schema(schema),
            }],
            "tool_choice": {"type": "tool", "name": "emit"},
            "messages": [{"role": "user", "content": json.dumps(payload, ensure_ascii=False)}],
        },
    )
    resp.raise_for_status()
    for block in resp.json().get("content", []):
        if block.get("type") == "tool_use":
            return json.dumps(block["input"])
    raise ValueError("No structured output returned.")


CALLS = {"gemini": "_gemini", "groq": "_groq", "anthropic": "_anthropic"}


def _one(name: str, instruction: str, payload: dict, schema: type[BaseModel], max_tokens: int):
    label = NAMES[name]
    call = globals()[CALLS[name]]
    try:
        text = call(instruction, payload, schema, max_tokens)
    except httpx.TimeoutException:
        raise AIUnavailable(504, f"{label} took too long to answer. Try again.")
    except httpx.HTTPStatusError as exc:
        status = exc.response.status_code
        try:
            message = str(exc.response.json().get("error", {}).get("message", ""))
        except (ValueError, AttributeError):
            message = ""
        message = _redact(message)
        logger.warning("%s request failed: %s %s", label, status, message[:300])
        if status in (401, 403) or "api_key" in message.lower():
            raise AIUnavailable(503, f"{label} rejected the API key. Check it in .env and restart.")
        if status == 404:
            raise AIUnavailable(503, f"The {label} model set in .env isn't available to your key.")
        if status == 429:
            raise AIUnavailable(503, f"{label} is rate-limited right now. Wait a minute and try again.")
        raise AIUnavailable(503, f"{label} couldn't answer right now ({status}). Try again.")
    except httpx.HTTPError:
        raise AIUnavailable(503, f"Couldn't reach {label}. Check your internet connection.")
    try:
        data = json.loads(text)
        # Some models wrap the object in a one-item list.
        if isinstance(data, list) and len(data) == 1 and isinstance(data[0], dict):
            data = data[0]
        return schema.model_validate(data)
    except (ValueError, KeyError, IndexError) as exc:
        logger.warning("%s returned unusable output: %s", label, str(exc)[:300])
        raise AIUnavailable(502, f"{label} returned an incomplete answer. Try again.")


def generate(instruction: str, payload: dict, schema: type[BaseModel], max_tokens: int = 5000):
    """Try each configured provider once, in order. Raises the first provider's error if all fail."""
    if not live():
        raise AIUnavailable(503, "Live AI is off. Add an API key to .env and set DEMO_MODE=false.")
    first_error = None
    for name in chain():
        try:
            return _one(name, instruction, payload, schema, max_tokens)
        except AIUnavailable as exc:
            logger.warning("Falling back after %s failed: %s", NAMES[name], exc.detail)
            first_error = first_error or exc
    raise first_error


# ---------------------------------------------------------------------------
# Free-form Markdown generation (study notes), streamed. Long, structured prose is far better
# when the model is not squeezing it into JSON strings, and streaming lets the learner start reading at once.
# ---------------------------------------------------------------------------

TEXT_TIMEOUT = httpx.Timeout(float(os.getenv("AI_TEXT_TIMEOUT_SECONDS", "180")), connect=15.0)


def _wait_for(think: str | None) -> httpx.Timeout:
    """How long to wait for the next piece of text. A busy model can sit silent for minutes before its first word;
    giving up early and moving to the next model is much faster for the learner."""
    if think == "low":
        return httpx.Timeout(float(os.getenv("AI_FAST_WAIT_SECONDS", "25")), connect=10.0)
    if think == "high":
        return httpx.Timeout(float(os.getenv("AI_CAREFUL_WAIT_SECONDS", "75")), connect=10.0)
    return TEXT_TIMEOUT


def _sse(resp):
    for line in resp.iter_lines():
        if line.startswith("data:"):
            data = line[5:].strip()
            if data and data != "[DONE]":
                try:
                    yield json.loads(data)
                except ValueError:
                    continue


def _gemini_stream(model: str, instruction: str, prompt: str, max_tokens: int, think: str | None = None):
    key = os.getenv("GEMINI_API_KEY", "").strip()
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{quote(model, safe='')}:streamGenerateContent"
    body = {
        "systemInstruction": {"parts": [{"text": instruction}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"maxOutputTokens": max_tokens, "temperature": 0.3},
    }
    if think:
        body["generationConfig"]["thinkingConfig"] = {"thinkingLevel": think}
    with httpx.stream("POST", url, params={"alt": "sse"}, headers={"x-goog-api-key": key}, json=body, timeout=_wait_for(think)) as resp:
        resp.raise_for_status()
        for event in _sse(resp):
            for cand in event.get("candidates", []):
                for part in cand.get("content", {}).get("parts", []):
                    if part.get("text") and not part.get("thought"):
                        yield part["text"]


def _groq_stream(model: str, instruction: str, prompt: str, max_tokens: int, think: str | None = None):
    key = os.getenv("GROQ_API_KEY", "").strip()
    body = {
        "model": model, "max_tokens": min(max_tokens, int(os.getenv("GROQ_MAX_OUTPUT", "9000"))), "temperature": 0.3, "stream": True,
        "messages": [{"role": "system", "content": instruction}, {"role": "user", "content": prompt}],
    }
    if "gpt-oss" in model:
        body["reasoning_effort"] = os.getenv("GROQ_REASONING_EFFORT", "medium")
    with httpx.stream("POST", "https://api.groq.com/openai/v1/chat/completions", headers={"Authorization": f"Bearer {key}"},
                      json=body, timeout=TEXT_TIMEOUT) as resp:
        resp.raise_for_status()
        for event in _sse(resp):
            for choice in event.get("choices", []):
                text = (choice.get("delta") or {}).get("content")
                if text:
                    yield text


def _anthropic_stream(model: str, instruction: str, prompt: str, max_tokens: int, think: str | None = None):
    key = os.getenv("ANTHROPIC_API_KEY", "").strip()
    with httpx.stream("POST", "https://api.anthropic.com/v1/messages", timeout=TEXT_TIMEOUT,
                      headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
                      json={"model": model, "max_tokens": min(max_tokens, 16000), "system": instruction, "stream": True,
                            "messages": [{"role": "user", "content": prompt}]}) as resp:
        resp.raise_for_status()
        for event in _sse(resp):
            if event.get("type") == "content_block_delta":
                text = (event.get("delta") or {}).get("text")
                if text:
                    yield text


STREAMS = {"gemini": _gemini_stream, "groq": _groq_stream, "anthropic": _anthropic_stream}


def text_attempts(part: str = "all") -> list[tuple[str, str, str | None]]:
    """(provider, model, thinking level) to try for study notes, in order.

    part="main" is the answer without the worked example: a fast model with light thinking, so text starts in seconds.
    part="example" is the worked example alone, written in parallel with more thinking so every traced state is right.
    Gemini 3 Flash is the fast default; Gemini 3.5 Flash (accurate but often slow when busy) and the other
    providers are fallbacks."""
    keys = {p for p in KEYS if os.getenv(KEYS[p], "").strip()}
    fast = os.getenv("GEMINI_NOTES_MODEL", "gemini-3-flash-preview")
    backup = os.getenv("GEMINI_NOTES_BACKUP", "gemini-3.5-flash")
    think = {"main": "low", "example": "high"}.get(part)
    candidates = [
        ("gemini", fast, think),
        ("gemini", backup, think),
        ("anthropic", os.getenv("CLAUDE_NOTES_MODEL") or os.getenv("CLAUDE_MODEL", "claude-haiku-5-5"), None),
        ("groq", os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"), None),
        ("gemini", os.getenv("LLM_MODEL", "gemini-3.5-flash-lite"), None),
    ]
    first = os.getenv("NOTES_PROVIDER", "").strip().lower()
    if first:
        candidates.sort(key=lambda c: c[0] != first)
    attempts = []
    for c in candidates:
        if c[0] in keys and c[:2] not in [a[:2] for a in attempts]:
            attempts.append(c)
    return attempts


def stream_text(instruction: str, prompt: str, on_text=None, max_tokens: int = 24000, min_chars: int = 400,
                part: str = "all") -> str:
    """Stream Markdown from the first provider that answers well enough.

    on_text(full_text_so_far) is called as text arrives; it restarts from "" when falling back to another provider.
    Raises AIUnavailable if every provider fails."""
    if not live():
        raise AIUnavailable(503, "Live AI is off.")
    for name, model, think in text_attempts(part):
        text = ""
        if on_text:
            on_text("")
        try:
            for piece in STREAMS[name](model, instruction, prompt, max_tokens, think):
                text += piece
                if on_text:
                    on_text(text)
        except httpx.HTTPError as exc:
            logger.warning("%s (%s) notes request failed: %s", NAMES[name], model, _redact(str(exc))[:200])
            continue
        text = text.strip()
        if len(text) >= min_chars:
            return text
        logger.warning("%s (%s) returned short notes (%d chars).", NAMES[name], model, len(text))
    raise AIUnavailable(503, "Couldn't write study notes right now. Try again in a minute.")
