from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class ChatRequest(BaseModel):
    message: str
    model: str = "qwen"
    filter_sources: Optional[List[str]] = None

class ChatResponse(BaseModel):
    answer: str
    confidence: str
    thought: str
    tool_used: str
    execution_detail: str
    result: Optional[Dict[str, Any]] = None
    chart: Optional[Dict[str, Any]] = None
    table: Optional[Dict[str, Any]] = None
    steps: Optional[List[Dict[str, Any]]] = None
    recommendations: List[str] = []

class DocumentItem(BaseModel):
    filename: str
    size: str
    uploaded_at: str
    status: str
    chunks: int

class DocumentUploadResponse(BaseModel):
    filename: str
    chunks_indexed: int
    status: str = "indexed"

class HealthResponse(BaseModel):
    status: str
    database: str
    chroma: str
