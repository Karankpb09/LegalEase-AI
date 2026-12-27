from fastapi import FastAPI
import uvicorn

from app.api.routes import router as v1_router
from app.core.config import get_settings

app = FastAPI(
    title="LegalEase AI — Document Intelligence & RAG Service",
    version="1.0.0",
    description="FastAPI microservice for document extraction, OCR, FAISS vector indexing, RAG Q&A, simplification, risk detection, and comparison.",
)


@app.get("/health")
async def health():
    settings = get_settings()
    llm_status = settings.active_llm_status()
    return {
        "status": "ok",
        "service": "legalease-ai-service",
        "llm_configured": llm_status.get("configured", False),
        "active_provider": llm_status.get("provider"),
        "active_model": llm_status.get("model"),
        "embedding_model": settings.embedding_model,
        "message": llm_status.get("message", "AI service ready."),
    }


app.include_router(v1_router)


if __name__ == "__main__":
    cfg = get_settings()
    uvicorn.run("main:app", host=cfg.ai_host, port=cfg.ai_port, reload=True)
