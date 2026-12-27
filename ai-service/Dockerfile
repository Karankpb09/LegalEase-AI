FROM python:3.11-slim

# System dependencies for PyMuPDF and Tesseract OCR (scanned PDFs)
RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    tesseract-ocr-eng \
    libglib2.0-0 \
    libgl1 \
    && rm -rf /var/lib/apt/lists/*

ENV PYTHONUNBUFFERED=1 \
    AI_HOST=0.0.0.0 \
    PORT=10000 \
    EMBEDDING_BACKEND=gemini

WORKDIR /app

# Lightweight dependencies without PyTorch (~120 MB RAM) so 512 MB free tiers never OOM
COPY requirements-render.txt .
RUN pip install --no-cache-dir -r requirements-render.txt

COPY . .
RUN mkdir -p /app/data/faiss_index

EXPOSE 10000

CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-10000}"]
