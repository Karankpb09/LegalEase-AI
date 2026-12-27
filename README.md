# LegalEase AI

**AI-Powered Indian Legal & Regulatory Document Intelligence Platform**

LegalEase AI helps ordinary users—students, employees, tenants, freelancers, and small businesses—understand complex legal agreements, contracts, government notifications, and regulatory documents in plain language.

> **Disclaimer:** LegalEase AI provides informational explanations only. It does not provide professional legal advice, and AI-generated risk labels or summaries are not definitive legal conclusions.

---

## Key Features

- **Document Upload & Multi-Format Extraction**: Supports PDF, DOCX, and TXT files (up to 20 MB) with PyMuPDF, `python-docx`, and Tesseract OCR fallback for scanned PDFs. Handles encrypted, empty, and corrupted files with explicit errors.
- **Two-Column Document Simplification**: Original document with page & clause navigation on the left; AI summary, key takeaways, clause-by-clause plain explanations, financial implications, and recommendations on the right.
- **Multilingual & Multi-Level Output**: Explanations in **English**, **Hindi**, and **Marathi** at **Beginner**, **Intermediate**, and **Professional** complexity levels.
- **Citation-Grounded RAG Chatbot**: Per-document isolated FAISS vector indexes + SentenceTransformers embeddings (`all-MiniLM-L6-v2`) answer questions strictly from retrieved chunks with page and section citations.
- **Risk & Obligation Detection**: Scans 10 legal categories (financial obligations, penalties, termination, renewal, confidentiality, liability, indemnity, dispute resolution, jurisdiction, ambiguity) using neutral severity labels.
- **Deterministic + AI Document Comparison**: Uses `difflib.SequenceMatcher` and regex extraction (currency, dates, notice periods) paired with AI summaries to compare two contract versions side by side.
- **Curated Indian Legal Glossary**: Searchable glossary in English, Hindi, and Marathi with Indian statutory references (`indiacode.nic.in`, `rbi.org.in`, `mca.gov.in`, `labour.gov.in`).
- **Security & Isolation**: JWT authentication, `bcrypt` password hashing, strict user-scoped MongoDB queries, UUID file storage outside public directories, rate limiting, and prompt-injection delimiters.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM, Axios, React Hook Form, Recharts, Lucide React |
| **Main Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer, Zod, Helmet, express-rate-limit |
| **AI Service** | Python 3.11+, FastAPI, PyMuPDF, python-docx, pytesseract, SentenceTransformers, FAISS, httpx |
| **LLM Providers** | Google Gemini API, OpenAI-compatible APIs, Local Ollama (configurable via env) |
| **Testing** | Jest + Supertest + mongodb-memory-server (Backend), Pytest (AI Service), Vitest + Testing Library (Frontend) |

---

## Architecture

```mermaid
flowchart TB
    User["User Browser (React + Vite + Tailwind)"]
    Backend["Main API Backend (Node.js + Express :5000)"]
    Mongo[("MongoDB")]
    FileStore[("Local File Storage (backend/uploads)")]
    AIService["AI Service (Python + FastAPI :8000)"]
    Extractor["PyMuPDF / python-docx / Tesseract OCR"]
    VectorDB[("Per-Doc FAISS Index + SentenceTransformers")]
    LLM["Configurable LLM (Gemini / OpenAI / Ollama)"]

    User -->|JWT REST API| Backend
    Backend -->|Mongoose| Mongo
    Backend -->|UUID Filenames| FileStore
    Backend -->|X-Internal-API-Key| AIService
    AIService --> Extractor
    Extractor --> VectorDB
    AIService --> VectorDB
    AIService --> LLM
```

Additional technical documentation:
- [docs/architecture.md](docs/architecture.md)
- [docs/database-schema.md](docs/database-schema.md)
- [docs/api-documentation.md](docs/api-documentation.md)

---

## Screenshots

- *Landing & Public Pages* — Clean navy/indigo legal-tech interface with feature overview and mandatory legal disclaimer.
- *Workspace Overview* — Real-time MongoDB stats, category distribution chart, and recent document/chat activity.
- *Two-Column Document Simplification* — Page/clause navigator alongside Beginner/Intermediate/Professional explanations in English, Hindi, or Marathi.
- *RAG Document Chat & Side-by-Side Comparison* — Citation cards referencing exact pages and word-level inline diffs.

---

## Setup & Installation

### Prerequisites
- **Node.js** >= 20
- **Python** >= 3.11
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)
- **Tesseract OCR** (optional, required only for scanned image-only PDFs)

### 1. Configure Environment Variables

Copy the `.env.example` file in each service:

```bash
cp backend/.env.example backend/.env
cp ai-service/.env.example ai-service/.env
cp frontend/.env.example frontend/.env
```

Ensure `AI_SERVICE_API_KEY` in `backend/.env` matches `AI_SERVICE_INTERNAL_KEY` in `ai-service/.env`, and set a strong `JWT_SECRET` in `backend/.env`.

### 2. Configure an AI LLM Provider (`ai-service/.env`)

Choose one of the following:
1. **Google Gemini**:
   ```env
   LLM_PROVIDER=gemini
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-3.8-flash
   ```
2. **OpenAI-Compatible Provider**:
   ```env
   LLM_PROVIDER=openai
   OPENAI_API_KEY=your_api_key
   OPENAI_BASE_URL=https://api.openai.com/v1
   OPENAI_MODEL=gpt-4o-mini
   ```
3. **Local Ollama**:
   ```env
   LLM_PROVIDER=ollama
   OLLAMA_BASE_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=llama3.2
   ```

If no provider is configured, the AI service returns a clear `503 AI_PROVIDER_NOT_CONFIGURED` error rather than fabricating responses.

### 3. Install Dependencies & Run Services

**Terminal 1 — Python AI Service:**
```bash
cd ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate | Linux/Mac: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 — Node.js Backend:**
```bash
cd backend
npm install
npm run dev
```

**Terminal 3 — React Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Running Tests

- **Backend (Jest + Supertest + MongoDB Memory Server):**
  ```bash
  cd backend && npm test
  ```
- **AI Service (Pytest):**
  ```bash
  cd ai-service && pytest -v
  ```
- **Frontend (Vitest + React Testing Library):**
  ```bash
  cd frontend && npm test
  ```

---

## Security Considerations
- Files are validated by MIME type, extension, and size (20 MB max) and stored under server-generated UUID filenames outside any static public folder.
- Every MongoDB query filters by `req.user._id`; modifying document IDs in API requests returns `404`.
- Deleting a document cascades to analyses, conversations, comparisons, stored files on disk, and the FAISS vector index.
- Document text is enclosed in `<DOCUMENT_CONTEXT>` / `<DOCUMENT_DATA>` delimiters and treated strictly as untrusted data to defend against prompt injection.

## Limitations & Future Enhancements
- Scanned PDFs require Tesseract OCR (`tesseract` binary) to be installed on the host.
- Large 100+ page documents currently truncate LLM simplification context to the first ~26,000 characters while keeping full-document FAISS chunk retrieval for RAG Q&A.
- Future enhancements: background job queue (BullMQ/Redis) for massive batch uploads, automated clause-level PDF highlight coordinates, and Hindi/Marathi OCR language packs (`hin`, `mar`).
