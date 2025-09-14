"""
Embeddings service for handling text embeddings and vector operations.
"""
import logging
from langchain_huggingface import HuggingFaceEmbeddings
from config import Config

logger = logging.getLogger(__name__)

class EmbeddingsService:
    """Service for managing text embeddings."""
    
    def __init__(self):
        self.embeddings = None
        self._initialize_embeddings()
    
    def _initialize_embeddings(self) -> None:
        """Initialize the embeddings model."""
        try:
            logger.info(f"Initializing embeddings model: {Config.EMBEDDINGS_MODEL}")
            
            self.embeddings = HuggingFaceEmbeddings(
                model_name=Config.EMBEDDINGS_MODEL,
                model_kwargs={'device': 'cpu'}
            )
            
            logger.info("✅ Embeddings model initialized successfully!")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize embeddings model: {e}")
            self.embeddings = None
    
    def get_embeddings(self):
        """Get the initialized embeddings instance."""
        return self.embeddings
    
    def is_ready(self) -> bool:
        """Check if embeddings service is ready for use."""
        return self.embeddings is not None
