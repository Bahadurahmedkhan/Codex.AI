"""
Refactored main FastAPI application with improved code organization.
This version separates concerns and uses service-based architecture.
"""
import logging
import tempfile
import shutil
import uuid
from datetime import datetime
from typing import List

from fastapi import FastAPI, File, UploadFile, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from config import Config
from models import (
    ChatMessage, ChatResponse, DocumentInfo, 
    HealthResponse, SuccessResponse
)
from error_handlers import (
    http_exception_handler, validation_exception_handler,
    general_exception_handler, validate_file_upload, validate_chat_message
)
from services import LLMService, EmbeddingsService, VectorStoreService

# Configure logging
logging.basicConfig(
    level=getattr(logging, Config.LOG_LEVEL),
    format=Config.LOG_FORMAT,
    handlers=[
        logging.FileHandler(Config.LOG_FILE),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Validate configuration
Config.validate_config()

# Initialize FastAPI app
app = FastAPI(
    title=Config.API_TITLE,
    version=Config.API_VERSION,
    description=Config.API_DESCRIPTION
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=Config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add exception handlers
app.add_exception_handler(HTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

# Initialize services
logger.info("Initializing services...")
embeddings_service = EmbeddingsService()
llm_service = LLMService()
vectorstore_service = VectorStoreService(embeddings_service, llm_service)
logger.info("Services initialized successfully!")

@app.get("/", response_model=dict)
async def root():
    """Root endpoint with basic API information."""
    return {
        "message": f"{Config.API_TITLE} is running!",
        "version": Config.API_VERSION,
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Comprehensive health check endpoint."""
    try:
        return HealthResponse(
            status="healthy" if all([
                vectorstore_service.is_ready(),
                embeddings_service.is_ready(),
                llm_service.is_ready()
            ]) else "unhealthy",
            vectorstore_ready=vectorstore_service.is_ready(),
            embeddings_ready=embeddings_service.is_ready(),
            llm_ready=llm_service.is_ready(),
            timestamp=datetime.now().isoformat()
        )
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        return HealthResponse(
            status="unhealthy",
            vectorstore_ready=False,
            embeddings_ready=False,
            llm_ready=False,
            timestamp=datetime.now().isoformat()
        )

@app.post("/upload", response_model=DocumentInfo)
async def upload_document(file: UploadFile = File(...)):
    """Upload and process a PDF document."""
    request_id = str(uuid.uuid4())
    logger.info(f"Upload request [{request_id}]: {file.filename}")
    
    # Validate file
    validate_file_upload(file)
    
    # Create temporary file
    tmp_path = None
    try:
        # Save uploaded file to temporary location
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
            shutil.copyfileobj(file.file, tmp_file)
            tmp_path = tmp_file.name
        
        # Process document
        success = vectorstore_service.add_documents(tmp_path)
        
        if not success:
            raise HTTPException(
                status_code=422, 
                detail="Failed to process document. Please check if the PDF is valid and not corrupted."
            )
        
        logger.info(f"Document processed successfully [{request_id}]: {file.filename}")
        
        return DocumentInfo(
            filename=file.filename,
            upload_time=datetime.now().isoformat(),
            status="processed"
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload failed [{request_id}]: {e}")
        raise HTTPException(
            status_code=500,
            detail="An error occurred while processing the document"
        )
    finally:
        # Clean up temporary file
        if tmp_path:
            try:
                shutil.rmtree(tmp_path, ignore_errors=True)
            except Exception as e:
                logger.warning(f"Failed to clean up temporary file {tmp_path}: {e}")

@app.post("/chat", response_model=ChatResponse)
async def chat(chat_message: ChatMessage):
    """Process a chat message and return AI response."""
    request_id = str(uuid.uuid4())
    logger.info(f"Chat request [{request_id}]: {chat_message.message[:100]}...")
    
    # Validate input
    validate_chat_message(chat_message.message)
    
    # Check if vector store is ready
    if not vectorstore_service.is_ready():
        raise HTTPException(
            status_code=400, 
            detail="No documents uploaded yet. Please upload a PDF first."
        )
    
    # Check if LLM is ready
    if not llm_service.is_ready():
        raise HTTPException(
            status_code=500, 
            detail="LLM not available. Please ensure your Hugging Face API token is valid and the model is accessible."
        )
    
    try:
        # Generate response
        result = vectorstore_service.query(chat_message.message)
        
        if not result:
            raise HTTPException(
                status_code=500,
                detail="Failed to generate response. Please try again."
            )
        
        logger.info(f"Chat response generated [{request_id}]")
        
        return ChatResponse(
            response=result["response"],
            session_id=chat_message.session_id or str(uuid.uuid4()),
            sources=result.get("sources", [])
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Chat failed [{request_id}]: {e}")
        raise HTTPException(
            status_code=500,
            detail="An error occurred while processing your message"
        )

@app.get("/documents", response_model=List[DocumentInfo])
async def list_documents():
    """List uploaded documents (placeholder implementation)."""
    # This is a simplified implementation
    # In a real application, you'd track uploaded documents in a database
    return []

@app.delete("/documents", response_model=SuccessResponse)
async def clear_documents():
    """Clear all uploaded documents."""
    request_id = str(uuid.uuid4())
    logger.info(f"Clear documents request [{request_id}]")
    
    try:
        success = vectorstore_service.clear_documents()
        
        if not success:
            raise HTTPException(
                status_code=500,
                detail="Failed to clear documents"
            )
        
        logger.info(f"Documents cleared successfully [{request_id}]")
        
        return SuccessResponse(
            message="All documents cleared successfully",
            timestamp=datetime.now().isoformat(),
            request_id=request_id
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Clear documents failed [{request_id}]: {e}")
        raise HTTPException(
            status_code=500,
            detail="An error occurred while clearing documents"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
