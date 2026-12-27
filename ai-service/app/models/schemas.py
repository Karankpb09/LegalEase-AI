from typing import Any, Literal
from pydantic import BaseModel, Field


LanguageType = Literal["English", "Hindi", "Marathi"]
ExplanationLevelType = Literal["Beginner", "Intermediate", "Professional"]


class ExtractAndIndexRequest(BaseModel):
    document_id: str
    file_path: str | None = None
    file_content_base64: str | None = None
    file_type: Literal["pdf", "docx", "txt"]
    title: str = ""
    category: str = "Other"


class PageInput(BaseModel):
    page_number: int
    text: str
    headings: list[str] = Field(default_factory=list)


class ClauseInput(BaseModel):
    clause_id: str
    heading: str = ""
    text: str
    page_number: int = 1


class SimplifyRequest(BaseModel):
    document_id: str
    title: str
    category: str = "Other"
    pages: list[PageInput]
    clauses: list[ClauseInput] = Field(default_factory=list)
    language: LanguageType = "English"
    explanation_level: ExplanationLevelType = "Beginner"


class RiskAnalysisRequest(BaseModel):
    document_id: str
    title: str
    category: str = "Other"
    pages: list[PageInput]
    clauses: list[ClauseInput] = Field(default_factory=list)
    language: LanguageType = "English"


class ChatMessageInput(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class RagChatRequest(BaseModel):
    document_id: str
    title: str
    question: str = Field(..., min_length=1, max_length=2000)
    history: list[ChatMessageInput] = Field(default_factory=list)
    language: LanguageType = "English"
    top_k: int = Field(default=5, ge=1, le=10)


class ComparisonDocInput(BaseModel):
    document_id: str
    title: str
    pages: list[PageInput] = Field(default_factory=list)
    clauses: list[ClauseInput] = Field(default_factory=list)


class CompareRequest(BaseModel):
    doc_a: ComparisonDocInput
    doc_b: ComparisonDocInput
    language: LanguageType = "English"


class GenericResponse(BaseModel):
    status: str
    data: dict[str, Any] = Field(default_factory=dict)
