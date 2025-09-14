"""
Error handling utilities and exception handlers for the RAG application.
"""
import logging
import traceback
import uuid
from datetime import datetime
from typing import Union

from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from pydantic import ValidationError

from models import ErrorResponse
from config import Config

logger = logging.getLogger(__name__)

class RAGException(Exception):
    """Base exception for RAG application errors."""
    
    def __init__(self, message: str, error_code: str = "RAG_ERROR", status_code: int = 500):
        self.message = message
        self.error_code = error_code
        self.status_code = status_code
        super().__init__(self.message)

class DocumentProcessingError(RAGException):
    """Exception raised when document processing fails."""
    
    def __init__(self, message: str):
        super().__init__(message, "DOCUMENT_PROCESSING_ERROR", 422)

class VectorStoreError(RAGException):
    """Exception raised when vector store operations fail."""
    
    def __init__(self, message: str):
        super().__init__(message, "VECTOR_STORE_ERROR", 500)

class LLMError(RAGException):
    """Exception raised when LLM operations fail."""
    
    def __init__(self, message: str):
        super().__init__(message, "LLM_ERROR", 500)

def create_error_response(
    error: Union[Exception, str],
    status_code: int = 500,
    request_id: str = None
) -> ErrorResponse:
    """Create a standardized error response."""
    if request_id is None:
        request_id = str(uuid.uuid4())
    
    if isinstance(error, Exception):
        error_message = str(error)
        error_type = error.__class__.__name__
    else:
        error_message = error
        error_type = "UnknownError"
    
    return ErrorResponse(
        error=error_type,
        detail=error_message,
        timestamp=datetime.now().isoformat(),
        request_id=request_id
    )

async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    """Handle HTTP exceptions."""
    request_id = str(uuid.uuid4())
    
    logger.warning(f"HTTP {exc.status_code} error [{request_id}]: {exc.detail}")
    
    error_response = create_error_response(
        error=exc.detail,
        status_code=exc.status_code,
        request_id=request_id
    )
    
    return JSONResponse(
        status_code=exc.status_code,
        content=error_response.dict()
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """Handle request validation errors."""
    request_id = str(uuid.uuid4())
    
    logger.warning(f"Validation error [{request_id}]: {exc.errors()}")
    
    error_response = create_error_response(
        error=f"Validation error: {exc.errors()}",
        status_code=422,
        request_id=request_id
    )
    
    return JSONResponse(
        status_code=422,
        content=error_response.dict()
    )

async def general_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Handle general exceptions."""
    request_id = str(uuid.uuid4())
    
    logger.error(f"Unhandled exception [{request_id}]: {str(exc)}")
    logger.error(f"Traceback: {traceback.format_exc()}")
    
    error_response = create_error_response(
        error="An unexpected error occurred",
        status_code=500,
        request_id=request_id
    )
    
    return JSONResponse(
        status_code=500,
        content=error_response.dict()
    )

def validate_file_upload(file) -> None:
    """Validate uploaded file."""
    if not file:
        raise HTTPException(status_code=400, detail="No file provided")
    
    if file.size > Config.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413, 
            detail=f"File too large. Maximum size is {Config.MAX_FILE_SIZE // (1024*1024)}MB"
        )
    
    if file.content_type not in Config.ALLOWED_FILE_TYPES:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid file type. Allowed types: {', '.join(Config.ALLOWED_FILE_TYPES)}"
        )

def validate_chat_message(message: str) -> None:
    """Validate chat message."""
    if not message or not message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    
    if len(message) > Config.MAX_MESSAGE_LENGTH:
        raise HTTPException(
            status_code=400, 
            detail=f"Message too long. Maximum length is {Config.MAX_MESSAGE_LENGTH} characters"
        )
