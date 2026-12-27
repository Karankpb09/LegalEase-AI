import os
from functools import lru_cache
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")


class Settings:
    def __init__(self) -> None:
        self.ai_host: str = os.getenv("AI_HOST", "127.0.0.1")
        self.ai_port: int = int(os.getenv("PORT") or os.getenv("AI_PORT") or "8000")
        self.internal_api_key: str = os.getenv("AI_SERVICE_INTERNAL_KEY", "")
        self.llm_provider: str = os.getenv("LLM_PROVIDER", "gemini").strip().lower()

        self.gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
        self.gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()

        self.openai_api_key: str = os.getenv("OPENAI_API_KEY", "").strip()
        self.openai_base_url: str = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
        self.openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()

        self.ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
        self.ollama_model: str = os.getenv("OLLAMA_MODEL", "llama3.2").strip()

        self.embedding_model: str = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2").strip()
        self.embedding_backend: str = os.getenv("EMBEDDING_BACKEND", "auto").strip().lower()
        index_dir = os.getenv("FAISS_INDEX_DIR", "./data/faiss_index")
        self.faiss_index_dir: Path = (BASE_DIR / index_dir).resolve() if not os.path.isabs(index_dir) else Path(index_dir)
        self.faiss_index_dir.mkdir(parents=True, exist_ok=True)

        self.tesseract_cmd: str = os.getenv("TESSERACT_CMD", "").strip()

    def active_llm_status(self) -> dict:
        provider = self.llm_provider
        if provider == "gemini" and self.gemini_api_key:
            return {"configured": True, "provider": "gemini", "model": self.gemini_model}
        if provider == "openai" and self.openai_api_key:
            return {"configured": True, "provider": "openai", "model": self.openai_model}
        if provider == "ollama" and self.ollama_base_url:
            return {"configured": True, "provider": "ollama", "model": self.ollama_model}

        # Auto-detect fallback if primary provider key isn't set
        if self.gemini_api_key:
            return {"configured": True, "provider": "gemini", "model": self.gemini_model}
        if self.openai_api_key:
            return {"configured": True, "provider": "openai", "model": self.openai_model}

        return {
            "configured": False,
            "provider": None,
            "model": None,
            "message": (
                "No AI LLM provider is configured. Set GEMINI_API_KEY, OPENAI_API_KEY, or "
                "LLM_PROVIDER=ollama with a running Ollama instance in ai-service/.env."
            ),
        }


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
