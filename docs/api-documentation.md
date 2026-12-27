# LegalEase AI — REST API Documentation

Base URL: `/api`
Authentication: `Authorization: Bearer <JWT_TOKEN>` for all protected endpoints.
All responses follow a consistent envelope:
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```
Errors return appropriate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `413`, `422`, `429`, `500`, `503`) with `{ "success": false, "message": "...", "code": "..." }`.

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register user (`name`, `email`, `password`, optional `preferredLanguage`).
- `POST /api/auth/login` — Authenticate user and issue JWT.
- `GET /api/auth/me` — Get current authenticated user profile.

## Documents (`/api/documents`) 
- `POST /api/documents/upload` — Multipart upload (`file`, `title`, `category`, `description`, optional `autoProcess`). Validates PDF/DOCX/TXT, stores file safely outside webroot, optionally triggers background processing.
- `GET /api/documents` — Paginated list of user's documents (`page`, `limit`, `category`, `status`, `search`).
- `GET /api/documents/:id` — Get single document details (pages, clauses, metadata) owned by user.
- `DELETE /api/documents/:id` — Delete document metadata, analyses, conversations, comparisons referencing it, stored file on disk, and FAISS vectors in AI service.
- `POST /api/documents/:id/process` — Trigger or retry text extraction + chunking + FAISS vector indexing.

## Analysis (`/api/analysis`)
- `POST /api/analysis/:documentId/simplify` — Generate summary, clause-by-clause simplification, and obligations (`language`: English/Hindi/Marathi, `explanationLevel`: Beginner/Intermediate/Professional, `forceRefresh`).
- `GET /api/analysis/:documentId` — Fetch existing analyses for the document (filterable by `language`, `explanationLevel`).
- `POST /api/analysis/:documentId/risks` — Run AI + rule-assisted risk & obligation detection (`language`, `forceRefresh`).

## Chat / RAG (`/api/chat`)
- `POST /api/chat/:documentId/message` — Send a question (`message`, optional `conversationId`, `language`). Retrieves top-k document chunks via FAISS, generates grounded answer with page/section citations.
- `GET /api/chat/:documentId/history` — List conversations and messages for a document.
- `POST /api/chat/:documentId/new` — Start a new conversation thread for a document.

## Comparison (`/api/comparison`)
- `POST /api/comparison` — Compare two user-owned documents (`documentAId`, `documentBId`, `language`). Runs deterministic diff + AI explanation.
- `GET /api/comparison` — List user's comparison history.
- `GET /api/comparison/:id` — Retrieve a specific comparison result.

## Glossary (`/api/glossary`)
- `GET /api/glossary` — List curated legal glossary terms (`category`, `language`, `page`, `limit`).
- `GET /api/glossary/search` — Search glossary by keyword (`q`, `category`).
- `GET /api/glossary/:id` — Get single glossary term details.

## Dashboard & Settings
- `GET /api/dashboard/stats` — Real aggregated MongoDB metrics (total uploaded, analyzed, risk flags, conversations, category distribution).
- `GET /api/dashboard/recent-activity` — Recent documents, analyses, conversations, and comparisons.
- `GET /api/settings` — User preferences + AI service provider status (non-secret status only).
- `PUT /api/settings` — Update user profile name, `preferredLanguage`, `preferredExplanationLevel`.

## Python AI Service Internal Endpoints (`ai-service/`)
Authenticated via `X-Internal-API-Key` header:
- `GET /health` — Health and LLM/embedding configuration readiness.
- `POST /api/v1/documents/extract-and-index` — Extract text (PyMuPDF/docx/txt/OCR), detect clauses, chunk, embed, and save per-document FAISS index.
- `DELETE /api/v1/documents/{document_id}/index` — Delete FAISS vector index for a deleted document.
- `POST /api/v1/analysis/simplify` — Summarize and simplify clauses in English/Hindi/Marathi at Beginner/Intermediate/Professional levels.
- `POST /api/v1/analysis/risks` — Detect risks and obligations with neutral labels (`Informational`, `Review recommended`, `Important`, `Potentially concerning`).
- `POST /api/v1/rag/chat` — Retrieve top-k chunks from document's FAISS index and produce strictly grounded response with citations.
- `POST /api/v1/comparison/compare` — Deterministic diff + financial/date/notice-period change extraction + AI explanation.
