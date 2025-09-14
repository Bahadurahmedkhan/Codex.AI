"""
Pydantic models for API request/response validation.
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class ChatMessage(BaseModel):
    """Model for chat message requests."""
    message: str = Field(..., min_length=1, max_length=1000, description="The user's message")
    session_id: Optional[str] = Field(None, description="Optional session identifier")

class ChatResponse(BaseModel):
    """Model for chat responses."""
    response: str = Field(..., description="The AI's response")
    session_id: str = Field(..., description="Session identifier")
    sources: List[str] = Field(default_factory=list, description="Source documents used for the response")

class DocumentInfo(BaseModel):
    """Model for document information."""
    filename: str = Field(..., description="Name of the uploaded file")
    upload_time: str = Field(..., description="Timestamp when the document was uploaded")
    status: str = Field(..., description="Processing status of the document")

class ErrorResponse(BaseModel):
    """Model for error responses."""
    error: str = Field(..., description="Error type or code")
    detail: str = Field(..., description="Detailed error message")
    timestamp: str = Field(..., description="Timestamp when the error occurred")
    request_id: str = Field(..., description="Unique identifier for the request")

class HealthResponse(BaseModel):
    """Model for health check responses."""
    status: str = Field(..., description="Overall health status")
    vectorstore_ready: bool = Field(..., description="Whether the vector store is ready")
    embeddings_ready: bool = Field(..., description="Whether the embeddings service is ready")
    llm_ready: bool = Field(..., description="Whether the LLM service is ready")
    timestamp: str = Field(..., description="Timestamp of the health check")

class SuccessResponse(BaseModel):
    """Model for successful operation responses."""
    message: str = Field(..., description="Success message")
    timestamp: str = Field(..., description="Timestamp of the operation")
    request_id: str = Field(..., description="Unique identifier for the request")
