# LegalEase AI — System Architecture

## Overview

LegalEase AI follows a decoupled three-tier microservices architecture separating presentation, core business logic/persistence, and AI/NLP document intelligence.

```mermaid
flowchart TB
    User["User Browser (React + Vite + Tailwind)"]
    Backend["Main API Backend (Node.js + Express)"]
    Mongo[("MongoDB (Users, Docs, Analysis, Chat, Comparisons)")]
    FileStore[("Local File Storage (backend/uploads)")]
    AIService["AI & Document Service (Python + FastAPI)"]
    Extractor["Document Extractor (PyMuPDF, python-docx, Tesseract OCR)"]
    Embedder["Embeddings (SentenceTransformers all-MiniLM-L6-v2)"]
    VectorDB[("FAISS Vector Index + Chunk Metadata")]
    LLM["Configurable LLM Provider (Gemini / OpenAI-Compatible / Ollama)"]

    User -->|HTTPS / JWT REST API| Backend
    Backend -->|Mongoose ODM| Mongo
    Backend -->|Multer UUID Filenames| FileStore
    Backend -->|Internal HTTP + Shared Key| AIService
    AIService --> Extractor
    Extractor --> Embedder
    Embedder --> VectorDB
    AIService -->|Retrieval + Grounded Prompt| LLM
    AIService -->|Top-k Chunks| VectorDB
```

## Service Responsibilities

1. **Frontend (`frontend/`)**:
   - React 19 / Vite SPA with Tailwind CSS, React Router, Context API (`AuthContext`), Axios interceptors, React Hook Form, and Recharts.
   - Public informational & authentication pages + responsive sidebar-based authenticated workspace.
   - Enforces legal disclaimers and clear distinction between document facts, AI explanations, and statutory references.

2. **Main Backend (`backend/`)**:
   - Express.js REST API acting as the single gateway for the frontend.
   - JWT authentication (`bcrypt` password hashing), user-scoped authorization on every resource, Multer file upload validation (MIME + extension + size + random filename), rate limiting, and Helmet security headers.
   - Stores metadata, parsed page/section structures, analysis outputs, chat histories, and comparison diffs in MongoDB.
   - Delegates document extraction, indexing, RAG QA, simplification, risk detection, and AI diff explanation to the Python FastAPI service.

3. **AI Service (`ai-service/`)**:
   - Stateless/index-backed Python FastAPI service isolated behind an internal service API key.
   - **Document Processing**: PyMuPDF (`fitz`) for PDFs, `python-docx` for DOCX, UTF-8/chardet for TXT, and Tesseract OCR fallback for image-only/scanned PDF pages. Preserves page numbers and detects section/clause boundaries.
   - **Embeddings & Vector Search**: `sentence-transformers/all-MiniLM-L6-v2` (with graceful TF-IDF/hash fallback only if explicitly in offline unit test mode) + per-document isolated FAISS indexes (`data/faiss_index/<document_id>/`) so unrelated user documents are never mixed in retrieval.
   - **LLM Provider Abstraction**: Unified interface supporting Google Gemini (`GEMINI_API_KEY`), OpenAI-compatible APIs (`OPENAI_API_KEY`, `OPENAI_BASE_URL`), and local Ollama (`OLLAMA_BASE_URL`). Returns explicit structured configuration error (`503 AI_PROVIDER_NOT_CONFIGURED`) if no provider is configured—never fabricates AI answers.
   - **Prompt Injection Defense**: Document text and user questions are wrapped in strict XML-style data delimiters (`<DOCUMENT_CONTEXT>`) with system instructions treating all document text strictly as untrusted data.
   - **Comparison Engine**: Deterministic `difflib` / clause-level text-diff algorithm paired with regex extraction of currency (`₹`, `INR`, `Rs.`), dates, notice periods, and durations, plus optional LLM explanation of material changes.
