"""
Configuration settings for the RAG application.
Centralizes all configuration values for better maintainability.
"""
import os
from typing import List
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class Config:
    """Application configuration class."""
    
    # API Configuration
    API_TITLE = "Cortex RAG API"
    API_VERSION = "1.0.0"
    API_DESCRIPTION = "A RAG (Retrieval-Augmented Generation) API for document processing and chat"
    
    # CORS Configuration
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173", 
        "http://0.0.0.0:5173",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://0.0.0.0:5175"
    ]
    
    # File Upload Configuration
    MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
    ALLOWED_FILE_TYPES = ["application/pdf"]
    UPLOAD_DIR = "uploads"
    
    # Chat Configuration
    MAX_MESSAGE_LENGTH = 1000
    MAX_RESPONSE_TOKENS = 150
    DEFAULT_TEMPERATURE = 0.3
    
    # Vector Store Configuration
    VECTOR_STORE_DIR = "db"
    CHUNK_SIZE = 1000
    CHUNK_OVERLAP = 200
    
    # Model Configuration
    EMBEDDINGS_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
    LLM_MODELS = [
        "google/flan-t5-base",
        "google/flan-t5-small", 
        "google/flan-t5-large"
    ]
    FALLBACK_MODEL = "gpt2"
    
    # Logging Configuration
    LOG_LEVEL = "INFO"
    LOG_FILE = "rag_app.log"
    LOG_FORMAT = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    
    # Environment Variables
    HUGGINGFACE_API_TOKEN = os.getenv("HUGGINGFACEHUB_API_TOKEN")
    
    @classmethod
    def validate_config(cls) -> bool:
        """Validate that all required configuration is present."""
        if not cls.HUGGINGFACE_API_TOKEN:
            raise ValueError(
                "HUGGINGFACEHUB_API_TOKEN environment variable not set. "
                "Please create a .env file in the backend directory with your Hugging Face API token."
            )
        return True
    
    @classmethod
    def get_llm_config(cls) -> dict:
        """Get LLM configuration parameters."""
        return {
            "max_new_tokens": cls.MAX_RESPONSE_TOKENS,
            "temperature": cls.DEFAULT_TEMPERATURE,
            "do_sample": True,
            "top_p": 0.9,
            "top_k": 50,
            "repetition_penalty": 1.2,
            "no_repeat_ngram_size": 3
        }
