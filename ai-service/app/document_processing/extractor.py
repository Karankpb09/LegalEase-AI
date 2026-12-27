import io
import os
import re
import shutil
from dataclasses import dataclass
from pathlib import Path
from typing import List

import pymupdf as fitz
from docx import Document as DocxDocument
from PIL import Image
import pytesseract

from app.core.config import get_settings


class DocumentExtractionError(Exception):
    def __init__(self, message: str, code: str = "EXTRACTION_ERROR", status_code: int = 422):
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


@dataclass
class ExtractedPage:
    page_number: int
    text: str
    headings: List[str]
    ocr_used: bool = False


@dataclass
class ExtractedClause:
    clause_id: str
    heading: str
    text: str
    page_number: int


@dataclass
class TextChunk:
    chunk_id: str
    text: str
    page_number: int
    section: str


HEADING_PATTERN = re.compile(
    r"^(?:(?:\d+(?:\.\d+)*[.)]?)\s+[A-Z].{2,80}|(?:Clause|Section|Article|Schedule)\s+[A-Z0-9IVX]+[:.\s-]*.*|[A-Z][A-Z\s&,/()-]{4,70})$"
)

CLAUSE_SPLIT_PATTERN = re.compile(
    r"(?m)^(?=(?:\d+(?:\.\d+)*[.)]\s+|Clause\s+\d+|Section\s+\d+|Article\s+[IVX0-9]+|[A-Z][A-Z\s&,/()-]{4,60}\n))"
)


def _configure_tesseract() -> bool:
    settings = get_settings()
    if settings.tesseract_cmd and os.path.exists(settings.tesseract_cmd):
        pytesseract.pytesseract.tesseract_cmd = settings.tesseract_cmd
        return True
    if shutil.which("tesseract"):
        return True
    default_win = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
    if os.path.exists(default_win):
        pytesseract.pytesseract.tesseract_cmd = default_win
        return True
    return False


def detect_headings(text: str) -> List[str]:
    headings: List[str] = []
    for line in text.splitlines():
        clean = line.strip()
        if 3 <= len(clean) <= 90 and HEADING_PATTERN.match(clean):
            headings.append(clean)
    return headings[:15]


def segment_clauses(pages: List[ExtractedPage]) -> List[ExtractedClause]:
    clauses: List[ExtractedClause] = []
    counter = 1

    for page in pages:
        raw = page.text.strip()
        if not raw:
            continue

        parts = [p.strip() for p in CLAUSE_SPLIT_PATTERN.split(raw) if p and p.strip()]
        if len(parts) <= 1:
            parts = [p.strip() for p in re.split(r"\n\s*\n+", raw) if p.strip()]

        for part in parts:
            if len(part) < 15:
                if clauses and clauses[-1].page_number == page.page_number:
                    clauses[-1].text = f"{clauses[-1].text}\n{part}".strip()
                continue

            lines = [ln.strip() for ln in part.splitlines() if ln.strip()]
            first_line = lines[0] if lines else "General Provision"
            heading = first_line[:95] if len(first_line) <= 95 else f"{first_line[:92]}..."
            clauses.append(
                ExtractedClause(
                    clause_id=f"clause-{counter}",
                    heading=heading,
                    text=part,
                    page_number=page.page_number,
                )
            )
            counter += 1

    return clauses


def chunk_pages(pages: List[ExtractedPage], chunk_size: int = 850, overlap: int = 140) -> List[TextChunk]:
    chunks: List[TextChunk] = []
    chunk_idx = 1

    for page in pages:
        text = re.sub(r"\s+", " ", page.text).strip()
        if not text:
            continue

        section = page.headings[0] if page.headings else f"Page {page.page_number}"
        start = 0
        while start < len(text):
            end = min(len(text), start + chunk_size)
            if end < len(text):
                last_period = text.rfind(". ", start + int(chunk_size * 0.5), end)
                if last_period != -1:
                    end = last_period + 1

            segment = text[start:end].strip()
            if segment:
                chunks.append(
                    TextChunk(
                        chunk_id=f"chunk-{chunk_idx}",
                        text=segment,
                        page_number=page.page_number,
                        section=section,
                    )
                )
                chunk_idx += 1

            if end >= len(text):
                break
            start = max(start + 1, end - overlap)

    return chunks


def extract_pdf(file_path: Path) -> tuple[List[ExtractedPage], str]:
    try:
        doc = fitz.open(str(file_path))
    except Exception as exc:
        raise DocumentExtractionError(
            f"Unable to open PDF file. It may be corrupted: {exc}",
            code="CORRUPTED_PDF",
            status_code=422,
        ) from exc

    try:
        if doc.is_encrypted:
            raise DocumentExtractionError(
                "This PDF is password-protected or encrypted. Please upload an unlocked PDF.",
                code="PASSWORD_PROTECTED_PDF",
                status_code=422,
            )

        if doc.page_count == 0:
            raise DocumentExtractionError("The uploaded PDF contains zero pages.", code="EMPTY_PDF", status_code=422)

        tesseract_ready = _configure_tesseract()
        pages: List[ExtractedPage] = []
        ocr_missing_pages = 0

        for idx in range(doc.page_count):
            page = doc.load_page(idx)
            text = (page.get_text("text") or "").strip()
            ocr_used = False

            if len(text) < 25:
                if tesseract_ready:
                    pix = page.get_pixmap(dpi=200)
                    img = Image.open(io.BytesIO(pix.tobytes("png")))
                    ocr_text = (pytesseract.image_to_string(img) or "").strip()
                    if ocr_text:
                        text = ocr_text
                        ocr_used = True
                elif len(page.get_images()) > 0:
                    ocr_missing_pages += 1

            if text:
                pages.append(
                    ExtractedPage(
                        page_number=idx + 1,
                        text=text,
                        headings=detect_headings(text),
                        ocr_used=ocr_used,
                    )
                )

        if not pages:
            if ocr_missing_pages > 0 and not tesseract_ready:
                raise DocumentExtractionError(
                    "This PDF appears to be scanned/image-based, and Tesseract OCR is not installed on the server. "
                    "Install Tesseract OCR (or set TESSERACT_CMD) to extract scanned PDFs.",
                    code="OCR_BINARY_MISSING",
                    status_code=422,
                )
            raise DocumentExtractionError(
                "No extractable text was found in the uploaded PDF.",
                code="EMPTY_PDF_TEXT",
                status_code=422,
            )

        method = "pymupdf+tesseract_ocr" if any(p.ocr_used for p in pages) else "pymupdf"
        return pages, method
    finally:
        doc.close()


def extract_docx(file_path: Path) -> tuple[List[ExtractedPage], str]:
    try:
        doc = DocxDocument(str(file_path))
    except Exception as exc:
        raise DocumentExtractionError(
            f"Unable to read DOCX file. It may be corrupted: {exc}",
            code="CORRUPTED_DOCX",
            status_code=422,
        ) from exc

    blocks: List[str] = []
    for para in doc.paragraphs:
        t = para.text.strip()
        if t:
            blocks.append(t)

    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
            if row_text:
                blocks.append(row_text)

    if not blocks:
        raise DocumentExtractionError("The uploaded DOCX document contains no readable text.", code="EMPTY_DOCX")

    # Group logical pages (~2200 chars per page) while keeping paragraphs intact
    pages: List[ExtractedPage] = []
    current_lines: List[str] = []
    current_len = 0
    page_num = 1

    for block in blocks:
        if current_len + len(block) > 2200 and current_lines:
            joined = "\n".join(current_lines)
            pages.append(ExtractedPage(page_number=page_num, text=joined, headings=detect_headings(joined)))
            page_num += 1
            current_lines = [block]
            current_len = len(block)
        else:
            current_lines.append(block)
            current_len += len(block) + 1

    if current_lines:
        joined = "\n".join(current_lines)
        pages.append(ExtractedPage(page_number=page_num, text=joined, headings=detect_headings(joined)))

    return pages, "python-docx"


def extract_txt(file_path: Path) -> tuple[List[ExtractedPage], str]:
    raw_bytes = file_path.read_bytes()
    if not raw_bytes.strip():
        raise DocumentExtractionError("The uploaded TXT file is empty.", code="EMPTY_TXT")

    text = None
    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
        try:
            text = raw_bytes.decode(encoding)
            break
        except UnicodeDecodeError:
            continue

    if text is None or not text.strip():
        raise DocumentExtractionError("Unable to decode TXT file content.", code="DECODE_ERROR")

    lines = text.splitlines()
    pages: List[ExtractedPage] = []
    current_lines: List[str] = []
    current_len = 0
    page_num = 1

    for line in lines:
        if current_len + len(line) > 2500 and current_lines:
            joined = "\n".join(current_lines).strip()
            if joined:
                pages.append(ExtractedPage(page_number=page_num, text=joined, headings=detect_headings(joined)))
                page_num += 1
            current_lines = [line]
            current_len = len(line)
        else:
            current_lines.append(line)
            current_len += len(line) + 1

    if current_lines:
        joined = "\n".join(current_lines).strip()
        if joined:
            pages.append(ExtractedPage(page_number=page_num, text=joined, headings=detect_headings(joined)))

    return pages, "text"


def extract_document(file_path: str, file_type: str) -> dict:
    path = Path(file_path)
    if not path.exists() or not path.is_file():
        raise DocumentExtractionError("Stored document file could not be found on disk.", code="FILE_NOT_FOUND", status_code=404)

    if path.stat().st_size == 0:
        raise DocumentExtractionError("The uploaded file is empty (0 bytes).", code="EMPTY_FILE", status_code=422)

    if file_type == "pdf":
        pages, method = extract_pdf(path)
    elif file_type == "docx":
        pages, method = extract_docx(path)
    elif file_type == "txt":
        pages, method = extract_txt(path)
    else:
        raise DocumentExtractionError(f"Unsupported file type: {file_type}", code="UNSUPPORTED_FILE_TYPE", status_code=400)

    clauses = segment_clauses(pages)
    chunks = chunk_pages(pages)
    full_text = "\n".join(p.text for p in pages)
    words = re.findall(r"\b\w+\b", full_text)

    return {
        "page_count": len(pages),
        "pages": [
            {
                "page_number": p.page_number,
                "text": p.text,
                "headings": p.headings,
                "ocr_used": p.ocr_used,
            }
            for p in pages
        ],
        "clauses": [
            {
                "clause_id": c.clause_id,
                "heading": c.heading,
                "text": c.text,
                "page_number": c.page_number,
            }
            for c in clauses
        ],
        "chunks": chunks,
        "metadata": {
            "char_count": len(full_text),
            "word_count": len(words),
            "chunk_count": len(chunks),
            "ocr_pages": sum(1 for p in pages if p.ocr_used),
            "extraction_method": method,
            "language_hint": "en",
        },
    }
