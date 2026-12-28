import base64
import os
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pymupdf as fitz
import pytest
from docx import Document as DocxDocument
from fastapi.testclient import TestClient

os.environ["EMBEDDING_BACKEND"] = "hashed"
os.environ["AI_SERVICE_INTERNAL_KEY"] = "test-internal-key"
os.environ["LLM_PROVIDER"] = "none"
os.environ["GEMINI_API_KEY"] = ""
os.environ["OPENAI_API_KEY"] = ""

from app.analysis.comparator import compute_deterministic_diff
from app.document_processing.extractor import DocumentExtractionError, extract_document
from app.embeddings.vector_store import delete_document_index, index_document_chunks, search_document_chunks
from app.models.schemas import ComparisonDocInput, PageInput
from main import app


@pytest.fixture
def client():
    return TestClient(app)


def test_pdf_extraction_and_page_preservation(tmp_path: Path):
    pdf_path = tmp_path / "sample_contract.pdf"
    doc = fitz.open()
    page1 = doc.new_page()
    page1.insert_text((72, 72), "1. Term and Rent\nThe monthly rent is INR 20,000 payable by the 5th of each month.")
    page2 = doc.new_page()
    page2.insert_text((72, 72), "2. Notice Period\nEither party may terminate with 30 days written notice.")
    doc.save(str(pdf_path))
    doc.close()

    extracted = extract_document(str(pdf_path), "pdf")
    assert extracted["page_count"] == 2
    assert extracted["pages"][0]["page_number"] == 1
    assert extracted["pages"][1]["page_number"] == 2
    assert "INR 20,000" in extracted["pages"][0]["text"]
    assert len(extracted["clauses"]) >= 2
    assert len(extracted["chunks"]) >= 2


def test_corrupted_and_password_protected_pdf_handling(tmp_path: Path):
    bad_pdf = tmp_path / "bad.pdf"
    bad_pdf.write_bytes(b"not a valid pdf")
    with pytest.raises(DocumentExtractionError) as exc_info:
        extract_document(str(bad_pdf), "pdf")
    assert exc_info.value.code == "CORRUPTED_PDF"

    locked_pdf = tmp_path / "locked.pdf"
    doc = fitz.open()
    p = doc.new_page()
    p.insert_text((72, 72), "Secret agreement")
    doc.save(str(locked_pdf), encryption=fitz.PDF_ENCRYPT_AES_256, owner_pw="owner", user_pw="user123")
    doc.close()

    with pytest.raises(DocumentExtractionError) as exc_locked:
        extract_document(str(locked_pdf), "pdf")
    assert exc_locked.value.code == "PASSWORD_PROTECTED_PDF"


def test_docx_extraction(tmp_path: Path):
    docx_path = tmp_path / "offer.docx"
    doc = DocxDocument()
    doc.add_heading("1. Compensation", level=1)
    doc.add_paragraph("Annual CTC is INR 12,00,000 subject to statutory deductions.")
    doc.add_heading("2. Confidentiality", level=1)
    doc.add_paragraph("Employee shall maintain confidentiality for 2 years after exit.")
    doc.save(str(docx_path))

    extracted = extract_document(str(docx_path), "docx")
    assert extracted["page_count"] >= 1
    assert "INR 12,00,000" in extracted["pages"][0]["text"]
    assert extracted["metadata"]["extraction_method"] == "python-docx"


def test_faiss_retrieval_and_document_isolation(tmp_path: Path):
    txt_a = tmp_path / "doc_a.txt"
    txt_a.write_text(
        "1. Security Deposit\nTenant paid INR 50,000 refundable deposit.\n\n2. Lock-in\nLock-in period is 6 months.",
        encoding="utf-8",
    )
    txt_b = tmp_path / "doc_b.txt"
    txt_b.write_text(
        "1. Probation\nEmployee probation is 3 months with 15 days notice period.",
        encoding="utf-8",
    )

    ext_a = extract_document(str(txt_a), "txt")
    ext_b = extract_document(str(txt_b), "txt")

    doc_a_id = "test_doc_a_isolation"
    doc_b_id = "test_doc_b_isolation"
    try:
        index_document_chunks(doc_a_id, ext_a["chunks"])
        index_document_chunks(doc_b_id, ext_b["chunks"])

        res_a = search_document_chunks(doc_a_id, "What is the security deposit?", top_k=3)
        assert len(res_a) >= 1
        assert "50,000" in res_a[0]["text"]
        assert all("probation" not in item["text"].lower() for item in res_a)
    finally:
        delete_document_index(doc_a_id)
        delete_document_index(doc_b_id)


def test_rag_chat_citations_and_missing_info(client: TestClient, tmp_path: Path):
    txt_path = tmp_path / "lease.txt"
    txt_path.write_text(
        "1. Rent\nMonthly rent is INR 24,000 payable on the 5th.\n\n2. Termination\nNotice period is 30 days.",
        encoding="utf-8",
    )

    headers = {"X-Internal-API-Key": "test-internal-key"}
    doc_id = "test_rag_doc_1"
    try:
        idx_res = client.post(
            "/api/v1/documents/extract-and-index",
            headers=headers,
            json={"document_id": doc_id, "file_path": str(txt_path), "file_type": "txt", "title": "Lease"},
        )
        assert idx_res.status_code == 200
        assert idx_res.json()["vector_indexed"] is True

        # Grounded response with citation
        with patch("app.rag.rag_engine.LLMClient.generate_json", new_callable=AsyncMock) as mock_gen:
            mock_gen.return_value = (
                {
                    "answer": "According to Page 1, the notice period is 30 days.",
                    "not_found_in_document": False,
                    "cited_chunk_ids": ["chunk-1"],
                    "distinction_note": "Extracted directly from the uploaded lease.",
                },
                "gemini:mock",
            )
            chat_res = client.post(
                "/api/v1/rag/chat",
                headers=headers,
                json={"document_id": doc_id, "title": "Lease", "question": "What is the notice period?", "language": "English"},
            )
            assert chat_res.status_code == 200
            body = chat_res.json()
            assert body["not_found_in_document"] is False
            assert len(body["citations"]) >= 1
            assert body["citations"][0]["page_number"] == 1

        # Missing information handling
        with patch("app.rag.rag_engine.LLMClient.generate_json", new_callable=AsyncMock) as mock_gen_missing:
            mock_gen_missing.return_value = (
                {
                    "answer": "This document does not mention parking fees or pet policy.",
                    "not_found_in_document": True,
                    "cited_chunk_ids": [],
                    "distinction_note": "Not stated in the uploaded document.",
                },
                "gemini:mock",
            )
            missing_res = client.post(
                "/api/v1/rag/chat",
                headers=headers,
                json={"document_id": doc_id, "title": "Lease", "question": "Are pets allowed?", "language": "English"},
            )
            assert missing_res.status_code == 200
            assert missing_res.json()["not_found_in_document"] is True
    finally:
        delete_document_index(doc_id)


def test_missing_llm_provider_returns_503(client: TestClient):
    headers = {"X-Internal-API-Key": "test-internal-key"}
    res = client.post(
        "/api/v1/analysis/simplify",
        headers=headers,
        json={
            "document_id": "doc1",
            "title": "Test",
            "category": "Other",
            "pages": [{"page_number": 1, "text": "Clause 1: Payment due in 15 days."}],
            "clauses": [{"clause_id": "c1", "heading": "Clause 1", "text": "Payment due in 15 days.", "page_number": 1}],
            "language": "English",
            "explanation_level": "Beginner",
        },
    )
    assert res.status_code == 503
    assert res.json()["detail"]["code"] == "AI_PROVIDER_NOT_CONFIGURED"


def test_deterministic_comparison_detects_financial_and_notice_changes():
    doc_a = ComparisonDocInput(
        document_id="a",
        title="Rental v1",
        pages=[PageInput(page_number=1, text="Monthly rent is INR 24,000. Either party may terminate with 30 days notice.")],
    )
    doc_b = ComparisonDocInput(
        document_id="b",
        title="Rental v2",
        pages=[
            PageInput(
                page_number=1,
                text="Monthly rent is INR 26,500. Licensee must serve 60 days notice.\n\nArbitration shall be held in Mumbai.",
            )
        ],
    )
    diff = compute_deterministic_diff(doc_a, doc_b)
    assert diff["stats"]["modified_count"] == 1
    assert diff["stats"]["added_count"] == 1
    assert len(diff["financial_changes"]) == 1
    assert len(diff["notice_period_changes"]) == 1


def test_base64_remote_file_extraction_and_indexing(client: TestClient):
    headers = {"X-Internal-API-Key": "test-internal-key"}
    doc_id = "test_base64_remote_doc"
    raw_text = b"1. Security Deposit\nRefundable deposit is INR 60,000.\n2. Notice\n30 days written notice."
    encoded = base64.b64encode(raw_text).decode("ascii")
    try:
        res = client.post(
            "/api/v1/documents/extract-and-index",
            headers=headers,
            json={
                "document_id": doc_id,
                "file_content_base64": encoded,
                "file_type": "txt",
                "title": "Remote Lease",
            },
        )
        assert res.status_code == 200
        data = res.json()
        assert data["vector_indexed"] is True
        assert data["page_count"] == 1
        assert "60,000" in data["pages"][0]["text"]
    finally:
        delete_document_index(doc_id)


def test_gemini_embedding_backend_with_mocked_http(monkeypatch):
    from unittest.mock import MagicMock
    from app.embeddings.vector_store import _gemini_embed_texts

    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.json.return_value = {
        "embeddings": [
            {"values": [3.0, 4.0]},
            {"values": [0.0, 5.0]},
        ]
    }

    mock_client = MagicMock()
    mock_client.__enter__.return_value.post.return_value = mock_resp

    with patch("app.embeddings.vector_store.httpx.Client", return_value=mock_client):
        arr = _gemini_embed_texts(["chunk one", "chunk two"], "fake-api-key")

    assert arr is not None
    assert arr.shape == (2, 2)
    assert round(float(arr[0][0]), 2) == 0.6
    assert round(float(arr[0][1]), 2) == 0.8


def test_rag_chat_auto_rebuilds_missing_index_from_pages(client: TestClient):
    headers = {"X-Internal-API-Key": "test-internal-key"}
    doc_id = "test_self_heal_doc"
    delete_document_index(doc_id)

    try:
        with patch("app.rag.rag_engine.LLMClient.generate_json", new_callable=AsyncMock) as mock_gen:
            mock_gen.return_value = (
                {
                    "answer": "Notice period is 45 days (Page 1).",
                    "not_found_in_document": False,
                    "cited_chunk_ids": ["chunk-1"],
                    "distinction_note": "From persisted pages.",
                },
                "gemini:mock",
            )
            res = client.post(
                "/api/v1/rag/chat",
                headers=headers,
                json={
                    "document_id": doc_id,
                    "title": "Self Heal Lease",
                    "question": "What is the notice period?",
                    "language": "English",
                    "pages": [{"page_number": 1, "text": "1. Termination\nNotice period is 45 days.", "headings": ["1. Termination"]}],
                },
            )
            assert res.status_code == 200
            assert "45 days" in res.json()["answer"]
            assert len(res.json()["citations"]) >= 1
    finally:
        delete_document_index(doc_id)
