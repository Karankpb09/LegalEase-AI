import json
import re
from typing import Any, Optional

import httpx

from app.core.config import get_settings


class LLMProviderError(Exception):
    def __init__(self, message: str, code: str = "LLM_ERROR", status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


class LLMNotConfiguredError(LLMProviderError):
    def __init__(self, message: str):
        super().__init__(message, code="AI_PROVIDER_NOT_CONFIGURED", status_code=503)


def _extract_json_block(raw_text: str) -> dict[str, Any]:
    cleaned = raw_text.strip()
    fence_match = re.search(r"```(?:json)?\s*(\{.*\})\s*```", cleaned, re.DOTALL)
    if fence_match:
        cleaned = fence_match.group(1)
    else:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            cleaned = cleaned[start : end + 1]

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise LLMProviderError(
            f"LLM returned malformed JSON output: {exc}",
            code="LLM_INVALID_JSON",
            status_code=502,
        ) from exc


class LLMClient:
    def __init__(self) -> None:
        self.settings = get_settings()

    def resolve_provider(self) -> tuple[str, str]:
        status = self.settings.active_llm_status()
        if not status.get("configured"):
            raise LLMNotConfiguredError(status.get("message", "No AI LLM provider is configured."))
        return status["provider"], status["model"]

    async def generate_text(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.2,
        expect_json: bool = False,
    ) -> tuple[str, str]:
        provider, model = self.resolve_provider()

        if provider == "gemini":
            text = await self._call_gemini(system_prompt, user_prompt, model, temperature, expect_json)
            return text, f"gemini:{model}"
        if provider == "openai":
            text = await self._call_openai(system_prompt, user_prompt, model, temperature, expect_json)
            return text, f"openai:{model}"
        if provider == "ollama":
            text = await self._call_ollama(system_prompt, user_prompt, model, temperature, expect_json)
            return text, f"ollama:{model}"

        raise LLMNotConfiguredError(f"Unsupported LLM provider '{provider}'.")

    async def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        temperature: float = 0.15,
    ) -> tuple[dict[str, Any], str]:
        raw_text, provider_label = await self.generate_text(
            system_prompt=system_prompt,
            user_prompt=user_prompt,
            temperature=temperature,
            expect_json=True,
        )
        return _extract_json_block(raw_text), provider_label

    async def _call_gemini(
        self,
        system_prompt: str,
        user_prompt: str,
        model: str,
        temperature: float,
        expect_json: bool,
    ) -> str:
        generation_config: dict[str, Any] = {"temperature": temperature}
        if expect_json:
            generation_config["responseMimeType"] = "application/json"

        payload = {
            "system_instruction": {"parts": [{"text": system_prompt}]},
            "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
            "generationConfig": generation_config,
        }

        candidate_models: list[str] = []
        for candidate in (model, "gemini-3.5-flash-lite", "gemini-flash-lite-latest"):
            if candidate and candidate not in candidate_models:
                candidate_models.append(candidate)

        resp = None
        last_exc: Exception | None = None
        async with httpx.AsyncClient(timeout=25.0) as client:
            for m_idx, target_model in enumerate(candidate_models):
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{target_model}:generateContent"
                try:
                    resp = await client.post(
                        url,
                        params={"key": self.settings.gemini_api_key},
                        json=payload,
                    )
                except httpx.TimeoutException as exc:
                    last_exc = exc
                    if m_idx < len(candidate_models) - 1:
                        continue
                    raise LLMProviderError(
                        "Gemini API timed out while generating response. Please retry.",
                        code="GEMINI_TIMEOUT",
                        status_code=504,
                    ) from exc
                except httpx.RequestError as exc:
                    raise LLMProviderError(
                        f"Network error calling Gemini API: {exc}",
                        code="GEMINI_NETWORK_ERROR",
                        status_code=502,
                    ) from exc

                if resp.status_code in (404, 503) and m_idx < len(candidate_models) - 1:
                    continue
                break

        if resp is None:
            raise LLMProviderError(
                f"Gemini API request failed: {last_exc}",
                code="GEMINI_NETWORK_ERROR",
                status_code=502,
            )

        if resp.status_code == 429:
            raise LLMProviderError("Gemini API rate limit exceeded. Please wait and retry.", code="LLM_RATE_LIMITED", status_code=429)
        if resp.status_code >= 400:
            raise LLMProviderError(
                f"Gemini API error ({resp.status_code}): {resp.text[:300]}",
                code="GEMINI_API_ERROR",
                status_code=502,
            )

        data = resp.json()
        candidates = data.get("candidates") or []
        if not candidates:
            raise LLMProviderError("Gemini returned no candidates.", code="GEMINI_EMPTY_RESPONSE", status_code=502)
        parts = candidates[0].get("content", {}).get("parts", [])
        text = "".join(p.get("text", "") for p in parts).strip()
        if not text:
            raise LLMProviderError("Gemini returned empty text.", code="GEMINI_EMPTY_RESPONSE", status_code=502)
        return text

    async def _call_openai(
        self,
        system_prompt: str,
        user_prompt: str,
        model: str,
        temperature: float,
        expect_json: bool,
    ) -> str:
        url = f"{self.settings.openai_base_url}/chat/completions"
        payload: dict[str, Any] = {
            "model": model,
            "temperature": temperature,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        if expect_json:
            payload["response_format"] = {"type": "json_object"}

        headers = {
            "Authorization": f"Bearer {self.settings.openai_api_key}",
            "Content-Type": "application/json",
        }

        try:
            async with httpx.AsyncClient(timeout=90.0) as client:
                resp = await client.post(url, headers=headers, json=payload)
        except httpx.RequestError as exc:
            raise LLMProviderError(f"Network error calling OpenAI-compatible API: {exc}", code="OPENAI_NETWORK_ERROR", status_code=502) from exc

        if resp.status_code == 429:
            raise LLMProviderError("OpenAI-compatible API rate limit exceeded.", code="LLM_RATE_LIMITED", status_code=429)
        if resp.status_code >= 400:
            raise LLMProviderError(
                f"OpenAI-compatible API error ({resp.status_code}): {resp.text[:300]}",
                code="OPENAI_API_ERROR",
                status_code=502,
            )

        data = resp.json()
        choices = data.get("choices") or []
        if not choices:
            raise LLMProviderError("OpenAI-compatible API returned no choices.", code="OPENAI_EMPTY_RESPONSE", status_code=502)
        return (choices[0].get("message", {}).get("content") or "").strip()

    async def _call_ollama(
        self,
        system_prompt: str,
        user_prompt: str,
        model: str,
        temperature: float,
        expect_json: bool,
    ) -> str:
        url = f"{self.settings.ollama_base_url}/api/chat"
        payload: dict[str, Any] = {
            "model": model,
            "stream": False,
            "options": {"temperature": temperature},
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        if expect_json:
            payload["format"] = "json"

        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                resp = await client.post(url, json=payload)
        except httpx.RequestError as exc:
            raise LLMProviderError(
                f"Cannot connect to local Ollama server at {self.settings.ollama_base_url}: {exc}",
                code="OLLAMA_UNREACHABLE",
                status_code=503,
            ) from exc

        if resp.status_code >= 400:
            raise LLMProviderError(
                f"Ollama error ({resp.status_code}): {resp.text[:300]}",
                code="OLLAMA_ERROR",
                status_code=502,
            )

        data = resp.json()
        return (data.get("message", {}).get("content") or "").strip()
