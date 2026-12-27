import base64
import binascii
import os
import tempfile

from fastapi import APIRouter, Depends, HTTPException

from app.analysis.analyzer import analyze_document_risks, simplify_document_content
from app.analysis.comparator import compare_documents_with_ai
from app.core.llm_client import LLMProviderError
from app.core.security import verify_internal_key
from app.document_processing.extractor import DocumentExtractionError, extract_document
from app.embeddings.vector_store import delete_document_index, index_document_chunks
from app.models.schemas import (
    CompareRequest,
    ExtractAndIndexRequest,
    RagChatRequest,
    RiskAnalysisRequest,
    SimplifyRequest,
)
from app.rag.rag_engine import answer_question_with_rag

router = APIRouter(prefix="/api/v1", dependencies=[Depends(verify_internal_key)])


@router.post("/documents/extract-and-index")
async def extract_and_index(payload: ExtractAndIndexRequest):
    temp_path = None
    try:
        target_path = payload.file_path
        if payload.file_content_base64:
            try:
                raw_bytes = base64.b64decode(payload.file_content_base64, validate=True)
            except (binascii.Error, ValueError) as exc:
                raise HTTPException(
                    status_code=400,
                    detail={"code": "INVALID_FILE_PAYLOAD", "message": f"Invalid base64 file content: {exc}"},
                ) from exc
            with tempfile.NamedTemporaryFile(delete=False, suffix=f".{payload.file_type}") as tmp:
                tmp.write(raw_bytes)
                temp_path = tmp.name
            target_path = temp_path

        if not target_path:
            raise HTTPException(
                status_code=400,
                detail={"code": "FILE_REQUIRED", "message": "Either file_content_base64 or file_path is required."},
            )

        extracted = extract_document(target_path, payload.file_type)
        indexed_count = index_document_chunks(payload.document_id, extracted["chunks"])
        return {
            "page_count": extracted["page_count"],
            "pages": extracted["pages"],
            "clauses": extracted["clauses"],
            "metadata": extracted["metadata"],
            "vector_indexed": indexed_count > 0,
            "indexed_chunks": indexed_count,
        }
    except DocumentExtractionError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail={"code": exc.code, "message": exc.message},
        ) from exc
    finally:
        if temp_path and os.path.exists(temp_path):
            os.unlink(temp_path)


@router.delete("/documents/{document_id}/index")
async def delete_index(document_id: str):
    deleted = delete_document_index(document_id)
    return {"deleted": deleted, "document_id": document_id}


@router.post("/analysis/simplify")
async def simplify(payload: SimplifyRequest):
    try:
        return await simplify_document_content(payload)
    except LLMProviderError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail={"code": exc.code, "message": exc.message},
        ) from exc


@router.post("/analysis/risks")
async def risks(payload: RiskAnalysisRequest):
    try:
        return await analyze_document_risks(payload)
    except LLMProviderError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail={"code": exc.code, "message": exc.message},
        ) from exc


@router.post("/rag/chat")
async def rag_chat(payload: RagChatRequest):
    try:
        return await answer_question_with_rag(payload)
    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=404,
            detail={"code": "VECTOR_INDEX_MISSING", "message": str(exc)},
        ) from exc
    except LLMProviderError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail={"code": exc.code, "message": exc.message},
        ) from exc


@router.post("/comparison/compare")
async def compare(payload: CompareRequest):
    return await compare_documents_with_ai(payload)
