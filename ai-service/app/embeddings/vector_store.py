import hashlib
import json
import re
import shutil
from pathlib import Path
from typing import List

import faiss
import httpx
import numpy as np

from app.core.config import get_settings
from app.document_processing.extractor import TextChunk

_sentence_model = None
_sentence_model_failed = False


def _hash_embed_texts(texts: List[str], dim: int = 384) -> np.ndarray:
    """Deterministic lightweight token-ngram projection used only when explicitly requested or offline fallback."""
    vectors = np.zeros((len(texts), dim), dtype="float32")
    for row_idx, text in enumerate(texts):
        tokens = re.findall(r"[a-zA-Z0-9\u0900-\u097F]+", text.lower())
        if not tokens:
            continue
        features = list(tokens) + [f"{tokens[i]}_{tokens[i+1]}" for i in range(len(tokens) - 1)]
        for feat in features:
            digest = hashlib.blake2b(feat.encode("utf-8"), digest_size=8).digest()
            idx = int.from_bytes(digest[:4], "little") % dim
            sign = 1.0 if (digest[4] & 1) == 0 else -1.0
            vectors[row_idx, idx] += sign
        norm = np.linalg.norm(vectors[row_idx])
        if norm > 0:
            vectors[row_idx] /= norm
    return vectors


def _get_sentence_transformer():
    global _sentence_model, _sentence_model_failed
    if _sentence_model is not None:
        return _sentence_model
    if _sentence_model_failed:
        return None

    settings = get_settings()
    if settings.embedding_backend == "hashed":
        return None

    try:
        from sentence_transformers import SentenceTransformer

        _sentence_model = SentenceTransformer(settings.embedding_model)
        return _sentence_model
    except Exception:
        _sentence_model_failed = True
        return None


def _gemini_embed_texts(texts: List[str], api_key: str) -> np.ndarray | None:
    """Use Gemini's lightweight cloud embedding API so 512 MB hosts don't need local PyTorch."""
    if not api_key or not texts:
        return None

    all_vectors: List[List[float]] = []
    batch_size = 50
    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:batchEmbedContents"

    try:
        with httpx.Client(timeout=30.0) as client:
            for start in range(0, len(texts), batch_size):
                batch = texts[start : start + batch_size]
                requests_payload = [
                    {
                        "model": "models/gemini-embedding-001",
                        "content": {"parts": [{"text": t}]},
                    }
                    for t in batch
                ]
                resp = client.post(url, params={"key": api_key}, json={"requests": requests_payload})
                if resp.status_code != 200:
                    return None
                embeddings = resp.json().get("embeddings") or []
                if len(embeddings) != len(batch):
                    return None
                for item in embeddings:
                    all_vectors.append(item["values"])

        arr = np.array(all_vectors, dtype="float32")
        norms = np.linalg.norm(arr, axis=1, keepdims=True)
        norms[norms == 0] = 1.0
        return arr / norms
    except Exception:
        return None


def embed_texts(texts: List[str]) -> np.ndarray:
    if not texts:
        return np.zeros((0, 384), dtype="float32")

    settings = get_settings()
    backend = settings.embedding_backend

    if backend == "hashed":
        return _hash_embed_texts(texts)

    if backend == "gemini":
        gem_vecs = _gemini_embed_texts(texts, settings.gemini_api_key)
        if gem_vecs is not None:
            return gem_vecs

    model = _get_sentence_transformer()
    if model is not None:
        arr = model.encode(texts, normalize_embeddings=True, convert_to_numpy=True)
        return arr.astype("float32")

    if settings.gemini_api_key:
        gem_vecs = _gemini_embed_texts(texts, settings.gemini_api_key)
        if gem_vecs is not None:
            return gem_vecs

    return _hash_embed_texts(texts)


def _doc_index_dir(document_id: str) -> Path:
    safe_id = re.sub(r"[^a-zA-Z0-9_-]", "", str(document_id))
    if not safe_id:
        raise ValueError("Invalid document_id for vector index")
    return get_settings().faiss_index_dir / safe_id


def index_document_chunks(document_id: str, chunks: List[TextChunk]) -> int:
    if not chunks:
        return 0

    target_dir = _doc_index_dir(document_id)
    target_dir.mkdir(parents=True, exist_ok=True)

    texts = [c.text for c in chunks]
    vectors = embed_texts(texts)
    dim = vectors.shape[1]

    index = faiss.IndexFlatIP(dim)
    index.add(vectors)
    faiss.write_index(index, str(target_dir / "index.faiss"))

    metadata = [
        {
            "chunk_id": c.chunk_id,
            "text": c.text,
            "page_number": c.page_number,
            "section": c.section,
        }
        for c in chunks
    ]
    (target_dir / "chunks.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    return len(chunks)


def search_document_chunks(document_id: str, query: str, top_k: int = 5) -> List[dict]:
    target_dir = _doc_index_dir(document_id)
    index_path = target_dir / "index.faiss"
    chunks_path = target_dir / "chunks.json"

    if not index_path.exists() or not chunks_path.exists():
        raise FileNotFoundError(f"Vector index not found for document {document_id}.")

    index = faiss.read_index(str(index_path))
    chunks = json.loads(chunks_path.read_text(encoding="utf-8"))
    if not chunks:
        return []

    query_vec = embed_texts([query])
    k = min(top_k, len(chunks))
    scores, indices = index.search(query_vec, k)

    results: List[dict] = []
    for score, idx in zip(scores[0], indices[0]):
        if idx < 0 or idx >= len(chunks):
            continue
        item = dict(chunks[idx])
        item["score"] = round(float(score), 4)
        results.append(item)

    return results


def delete_document_index(document_id: str) -> bool:
    target_dir = _doc_index_dir(document_id)
    if target_dir.exists() and target_dir.is_dir():
        shutil.rmtree(target_dir, ignore_errors=True)
        return True
    return False
