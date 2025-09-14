from fastapi import FastAPI, File, UploadFile, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel, ValidationError
import os
import tempfile
import shutil
from typing import List, Optional
import uuid
from datetime import datetime
import logging
import traceback
from dotenv import load_dotenv

# LangChain imports
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_huggingface import HuggingFaceEndpoint
from langchain.chains import RetrievalQA
from langchain_community.document_loaders import PyPDFLoader

# Load environment variables from .env file
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('rag_app.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Check for Hugging Face API Token
if os.getenv("HUGGINGFACEHUB_API_TOKEN") is None:
    logger.error("HUGGINGFACEHUB_API_TOKEN environment variable not set.")
    print("Error: HUGGINGFACEHUB_API_TOKEN environment variable not set.")
    print("Please create a .env file in the backend directory with your Hugging Face API token.")
    exit()

# Initialize FastAPI app
app = FastAPI(title="Cortex RAG API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://0.0.0.0:5173", "http://localhost:5175", "http://127.0.0.1:5175", "http://0.0.0.0:5175"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for document storage
vectorstore = None
qa_chain = None
embeddings = None

# Initialize embeddings model
def initialize_embeddings():
    global embeddings
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={'device': 'cpu'}
    )

# Initialize LLM
def initialize_llm():
    # Try multiple FLAN-T5 variants for better reliability
    flan_models = [
        "google/flan-t5-base",
        "google/flan-t5-small", 
        "google/flan-t5-large"
    ]
    
    for model_name in flan_models:
        try:
            # Try using HuggingFacePipeline with FLAN-T5 (most reliable for RAG)
            from langchain_huggingface import HuggingFacePipeline
            from transformers import pipeline, AutoTokenizer, AutoModelForSeq2SeqLM
            
            print(f"Initializing local FLAN-T5 model: {model_name}...")
            tokenizer = AutoTokenizer.from_pretrained(model_name)
            model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
            
            # Create a text2text generation pipeline optimized for Q&A
            pipe = pipeline(
                "text2text-generation",
                model=model,
                tokenizer=tokenizer,
                max_new_tokens=150,
                temperature=0.3,
                do_sample=True,
                top_p=0.9,
                top_k=50,
                repetition_penalty=1.2,
                no_repeat_ngram_size=3
            )
            
            llm = HuggingFacePipeline(pipeline=pipe)
            print(f"✅ Local FLAN-T5 ({model_name}) LLM initialized successfully!")
            return llm
            
        except Exception as e:
            print(f"⚠️  Could not initialize {model_name}: {e}")
            continue
    
    # If all FLAN-T5 variants fail, try alternative models
    print("All FLAN-T5 variants failed, trying alternative models...")
    
    try:
        # Try local GPT-2 as fallback
        from langchain_huggingface import HuggingFacePipeline
        from transformers import pipeline, AutoTokenizer, AutoModelForCausalLM
        
        print("Trying local GPT-2 pipeline...")
        model_name = "gpt2"
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForCausalLM.from_pretrained(model_name)
        
        # Add padding token if it doesn't exist
        if tokenizer.pad_token is None:
            tokenizer.pad_token = tokenizer.eos_token
        
        # Create a text generation pipeline
        pipe = pipeline(
            "text-generation",
            model=model,
            tokenizer=tokenizer,
            max_new_tokens=100,
            temperature=0.7,
            return_full_text=False,
            pad_token_id=tokenizer.eos_token_id,
            do_sample=True,
            top_p=0.9,
            top_k=50,
            repetition_penalty=1.2
        )
        
        llm = HuggingFacePipeline(pipeline=pipe)
        print("✅ Local GPT-2 LLM initialized successfully!")
        return llm
        
    except Exception as e:
        print(f"⚠️  Could not initialize local GPT-2: {e}")
    
    # Last resort: try HuggingFace Endpoint (may have API issues)
    try:
        from langchain_huggingface import HuggingFaceEndpoint
        
        print("Trying HuggingFace Endpoint with GPT-2...")
        llm = HuggingFaceEndpoint(
            repo_id="gpt2",
            temperature=0.7,
            max_new_tokens=150,
            huggingfacehub_api_token=os.getenv("HUGGINGFACEHUB_API_TOKEN")
        )
        
        print("✅ HuggingFace Endpoint GPT-2 LLM initialized successfully!")
        return llm
        
    except Exception as e:
        print(f"❌ Could not initialize any LLM: {e}")
        return None

# Pydantic models
class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    session_id: str
    sources: List[str] = []

class DocumentInfo(BaseModel):
    filename: str
    upload_time: str
    status: str

class ErrorResponse(BaseModel):
    error: str
    detail: str
    timestamp: str
    request_id: str

class HealthResponse(BaseModel):
    status: str
    vectorstore_ready: bool
    embeddings_ready: bool
    llm_ready: bool
    timestamp: str

# Global exception handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    request_id = str(uuid.uuid4())
    logger.error(f"HTTP Exception [{request_id}]: {exc.status_code} - {exc.detail}")
    
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            error=f"HTTP {exc.status_code}",
            detail=exc.detail,
            timestamp=datetime.now().isoformat(),
            request_id=request_id
        ).dict()
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    request_id = str(uuid.uuid4())
    logger.error(f"Validation Error [{request_id}]: {exc.errors()}")
    
    return JSONResponse(
        status_code=422,
        content=ErrorResponse(
            error="Validation Error",
            detail=f"Invalid request data: {exc.errors()}",
            timestamp=datetime.now().isoformat(),
            request_id=request_id
        ).dict()
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    request_id = str(uuid.uuid4())
    logger.error(f"Unhandled Exception [{request_id}]: {str(exc)}", exc_info=True)
    
    return JSONResponse(
        status_code=500,
        content=ErrorResponse(
            error="Internal Server Error",
            detail="An unexpected error occurred. Please try again later.",
            timestamp=datetime.now().isoformat(),
            request_id=request_id
        ).dict()
    )

# Initialize on startup
@app.on_event("startup")
async def startup_event():
    try:
        # Ensure db directory exists
        os.makedirs("./db", exist_ok=True)
        initialize_embeddings()
        logger.info("Cortex RAG API started successfully!")
        print("Cortex RAG API started successfully!")
    except Exception as e:
        logger.error(f"Error during startup: {e}", exc_info=True)
        print(f"Error during startup: {e}")
        raise

@app.get("/")
async def root():
    return {"message": "Cortex RAG API is running!"}

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Comprehensive health check endpoint"""
    try:
        return HealthResponse(
            status="healthy",
            vectorstore_ready=vectorstore is not None,
            embeddings_ready=embeddings is not None,
            llm_ready=qa_chain is not None,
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
    """Upload and process a PDF document"""
    request_id = str(uuid.uuid4())
    logger.info(f"Upload request [{request_id}]: {file.filename}")
    
    # Validate file
    if not file.filename:
        logger.warning(f"Upload request [{request_id}]: No filename provided")
        raise HTTPException(status_code=400, detail="No file provided")
    
    if not file.filename.lower().endswith('.pdf'):
        logger.warning(f"Upload request [{request_id}]: Invalid file type - {file.filename}")
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    # Check file size (limit to 50MB)
    file_size = 0
    content = await file.read()
    file_size = len(content)
    if file_size > 50 * 1024 * 1024:  # 50MB
        logger.warning(f"Upload request [{request_id}]: File too large - {file_size} bytes")
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 50MB")
    
    if file_size == 0:
        logger.warning(f"Upload request [{request_id}]: Empty file")
        raise HTTPException(status_code=400, detail="File is empty")
    
    # Reset file pointer
    await file.seek(0)
    
    if embeddings is None:
        logger.error(f"Upload request [{request_id}]: Embeddings not initialized")
        raise HTTPException(status_code=500, detail="Embeddings not initialized. Please restart the server.")
    
    tmp_path = None
    try:
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
            shutil.copyfileobj(file.file, tmp_file)
            tmp_path = tmp_file.name
        
        logger.info(f"Upload request [{request_id}]: Processing PDF - {file.filename}")
        
        # Load PDF
        try:
            loader = PyPDFLoader(tmp_path)
            documents = loader.load()
            
            if not documents:
                raise HTTPException(status_code=400, detail="PDF file appears to be empty or corrupted")
                
        except Exception as e:
            logger.error(f"Upload request [{request_id}]: PDF loading failed - {str(e)}")
            raise HTTPException(status_code=400, detail="Failed to read PDF file. Please ensure it's a valid PDF.")
        
        # Split documents with smaller chunks for T5 model
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=100
        )
        texts = text_splitter.split_documents(documents)
        
        if not texts:
            raise HTTPException(status_code=400, detail="No text content found in PDF")
        
        logger.info(f"Upload request [{request_id}]: Created {len(texts)} text chunks")
        
        # Create or update vectorstore
        global vectorstore, qa_chain
        try:
            if vectorstore is None:
                vectorstore = Chroma.from_documents(
                    documents=texts,
                    embedding=embeddings,
                    persist_directory="./db"
                )
                logger.info(f"Upload request [{request_id}]: Created new vectorstore")
            else:
                vectorstore.add_documents(texts)
                logger.info(f"Upload request [{request_id}]: Added documents to existing vectorstore")
        except Exception as e:
            logger.error(f"Upload request [{request_id}]: Vectorstore operation failed - {str(e)}")
            raise HTTPException(status_code=500, detail="Failed to create vector database. Please try again.")
        
        # Initialize QA chain
        try:
            llm = initialize_llm()
            if llm:
                from langchain.prompts import PromptTemplate
                
                # Create a custom prompt template optimized for FLAN-T5 and other instruction-following models
                prompt_template = """Given the following context, please provide a clear and accurate answer to the question. If the answer cannot be found in the context, please say so.

Context: {context}

Question: {question}

Please provide a detailed and helpful answer based on the context above:"""
                
                PROMPT = PromptTemplate(
                    template=prompt_template, input_variables=["context", "question"]
                )
                
                qa_chain = RetrievalQA.from_chain_type(
                    llm=llm,
                    chain_type="stuff",
                    retriever=vectorstore.as_retriever(search_kwargs={"k": 4}),
                    return_source_documents=True,
                    chain_type_kwargs={"prompt": PROMPT}
                )
                logger.info(f"Upload request [{request_id}]: QA chain initialized successfully")
            else:
                logger.warning(f"Upload request [{request_id}]: LLM initialization failed")
                # Don't fail the upload if LLM fails - user can still upload documents
        except Exception as e:
            logger.error(f"Upload request [{request_id}]: QA chain initialization failed - {str(e)}")
            # Don't fail the upload if QA chain fails - user can still upload documents
        
        logger.info(f"Upload request [{request_id}]: Successfully processed {file.filename}")
        
        return DocumentInfo(
            filename=file.filename,
            upload_time=datetime.now().isoformat(),
            status="processed"
        )
        
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        logger.error(f"Upload request [{request_id}]: Unexpected error - {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")
    finally:
        # Clean up temporary file
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception as e:
                logger.warning(f"Failed to clean up temporary file {tmp_path}: {e}")

@app.post("/chat", response_model=ChatResponse)
async def chat(chat_message: ChatMessage):
    """Process a chat message and return AI response"""
    request_id = str(uuid.uuid4())
    logger.info(f"Chat request [{request_id}]: {chat_message.message[:100]}...")
    
    # Validate input
    if not chat_message.message or not chat_message.message.strip():
        logger.warning(f"Chat request [{request_id}]: Empty message")
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    
    if len(chat_message.message) > 1000:
        logger.warning(f"Chat request [{request_id}]: Message too long")
        raise HTTPException(status_code=400, detail="Message too long. Maximum length is 1000 characters")
    
    if vectorstore is None:
        logger.warning(f"Chat request [{request_id}]: No vectorstore available")
        raise HTTPException(status_code=400, detail="No documents uploaded yet. Please upload a PDF first.")
    
    if qa_chain is None:
        logger.error(f"Chat request [{request_id}]: QA chain not available")
        raise HTTPException(status_code=500, detail="LLM not available. Please ensure your Hugging Face API token is valid and the model is accessible.")
    
    try:
        # Generate response
        logger.info(f"Chat request [{request_id}]: Processing query with QA chain")
        result = qa_chain({"query": chat_message.message})
        logger.info(f"Chat request [{request_id}]: QA chain completed successfully")
        
        # Validate result
        if not result or "result" not in result:
            logger.error(f"Chat request [{request_id}]: Invalid QA chain result")
            raise HTTPException(status_code=500, detail="Invalid response from AI model")
        
        # Extract sources
        sources = []
        if "source_documents" in result:
            logger.info(f"Chat request [{request_id}]: Found {len(result['source_documents'])} source documents")
            for i, doc in enumerate(result["source_documents"]):
                try:
                    if hasattr(doc, 'metadata') and 'source' in doc.metadata:
                        sources.append(doc.metadata['source'])
                        logger.debug(f"Chat request [{request_id}]: Source {i}: {doc.metadata['source']}")
                except Exception as e:
                    logger.warning(f"Chat request [{request_id}]: Error processing source document {i}: {e}")
        
        session_id = chat_message.session_id or str(uuid.uuid4())
        
        logger.info(f"Chat request [{request_id}]: Successfully generated response")
        
        return ChatResponse(
            response=result["result"],
            session_id=session_id,
            sources=list(set(sources))
        )
        
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        logger.error(f"Chat request [{request_id}]: Error processing chat - {str(e)}", exc_info=True)
        
        # Provide more specific error messages based on error type
        error_str = str(e).lower()
        if "not supported for task" in error_str:
            raise HTTPException(status_code=500, detail="LLM model configuration error. Please check the model compatibility.")
        elif "api token" in error_str or "authentication" in error_str or "unauthorized" in error_str:
            raise HTTPException(status_code=500, detail="Authentication error. Please check your Hugging Face API token.")
        elif "stopiteration" in error_str or "provider" in error_str:
            raise HTTPException(status_code=500, detail="LLM provider error. The model may not be available or compatible.")
        elif "timeout" in error_str:
            raise HTTPException(status_code=500, detail="Request timeout. The model is taking too long to respond.")
        elif "index out of range" in error_str or "sequence length" in error_str:
            raise HTTPException(status_code=500, detail="Context too long for the model. Please try a more specific question.")
        elif "connection" in error_str or "network" in error_str:
            raise HTTPException(status_code=500, detail="Network error. Please check your internet connection and try again.")
        else:
            # Generic error for unexpected issues
            raise HTTPException(status_code=500, detail="Error processing chat. Please try again with a different question.")

@app.get("/documents")
async def list_documents():
    """List uploaded documents"""
    request_id = str(uuid.uuid4())
    logger.info(f"List documents request [{request_id}]")
    
    try:
        if vectorstore is None:
            logger.info(f"List documents request [{request_id}]: No vectorstore available")
            return {"documents": []}
        
        # This is a simplified version - in production you'd want to track document metadata
        logger.info(f"List documents request [{request_id}]: Documents available")
        return {"documents": ["PDF documents are loaded in the vectorstore"]}
    except Exception as e:
        logger.error(f"List documents request [{request_id}]: Error - {str(e)}")
        raise HTTPException(status_code=500, detail="Error retrieving document list")

@app.delete("/documents")
async def clear_documents():
    """Clear all uploaded documents"""
    request_id = str(uuid.uuid4())
    logger.info(f"Clear documents request [{request_id}]")
    
    try:
        global vectorstore, qa_chain
        vectorstore = None
        qa_chain = None
        
        # Clear ChromaDB data
        if os.path.exists("./db"):
            shutil.rmtree("./db")
            logger.info(f"Clear documents request [{request_id}]: Removed database directory")
        
        os.makedirs("./db", exist_ok=True)
        logger.info(f"Clear documents request [{request_id}]: Successfully cleared all documents")
        
        return {"message": "All documents cleared successfully"}
    except Exception as e:
        logger.error(f"Clear documents request [{request_id}]: Error - {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Error clearing documents: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
