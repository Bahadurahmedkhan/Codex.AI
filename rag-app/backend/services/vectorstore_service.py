"""
Vector store service for managing document storage and retrieval.
"""
import logging
import os
from typing import List, Optional
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import PyPDFLoader
from langchain.chains import RetrievalQA
from config import Config
from .embeddings_service import EmbeddingsService
from .llm_service import LLMService

logger = logging.getLogger(__name__)

class VectorStoreService:
    """Service for managing vector store operations."""
    
    def __init__(self, embeddings_service: EmbeddingsService, llm_service: LLMService):
        self.embeddings_service = embeddings_service
        self.llm_service = llm_service
        self.vectorstore = None
        self.qa_chain = None
        self._initialize_vectorstore()
    
    def _initialize_vectorstore(self) -> None:
        """Initialize the vector store."""
        try:
            # Create vector store directory if it doesn't exist
            os.makedirs(Config.VECTOR_STORE_DIR, exist_ok=True)
            
            # Initialize ChromaDB
            self.vectorstore = Chroma(
                persist_directory=Config.VECTOR_STORE_DIR,
                embedding_function=self.embeddings_service.get_embeddings()
            )
            
            # Initialize QA chain if both services are ready
            if self.embeddings_service.is_ready() and self.llm_service.is_ready():
                self._initialize_qa_chain()
            
            logger.info("✅ Vector store initialized successfully!")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize vector store: {e}")
            self.vectorstore = None
    
    def _initialize_qa_chain(self) -> None:
        """Initialize the QA chain."""
        try:
            if self.vectorstore and self.llm_service.is_ready():
                self.qa_chain = RetrievalQA.from_chain_type(
                    llm=self.llm_service.get_llm(),
                    chain_type="stuff",
                    retriever=self.vectorstore.as_retriever(search_kwargs={"k": 4}),
                    return_source_documents=True
                )
                logger.info("✅ QA chain initialized successfully!")
            else:
                logger.warning("⚠️  Cannot initialize QA chain: missing dependencies")
                
        except Exception as e:
            logger.error(f"❌ Failed to initialize QA chain: {e}")
            self.qa_chain = None
    
    def add_documents(self, file_path: str) -> bool:
        """Add documents to the vector store."""
        try:
            if not self.vectorstore:
                logger.error("Vector store not initialized")
                return False
            
            # Load PDF document
            loader = PyPDFLoader(file_path)
            documents = loader.load()
            
            if not documents:
                logger.warning("No documents loaded from PDF")
                return False
            
            # Split documents into chunks
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=Config.CHUNK_SIZE,
                chunk_overlap=Config.CHUNK_OVERLAP
            )
            splits = text_splitter.split_documents(documents)
            
            # Add to vector store
            self.vectorstore.add_documents(splits)
            self.vectorstore.persist()
            
            # Reinitialize QA chain if needed
            if not self.qa_chain and self.llm_service.is_ready():
                self._initialize_qa_chain()
            
            logger.info(f"✅ Added {len(splits)} document chunks to vector store")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to add documents: {e}")
            return False
    
    def query(self, question: str) -> Optional[dict]:
        """Query the vector store for relevant information."""
        try:
            if not self.qa_chain:
                logger.error("QA chain not initialized")
                return None
            
            result = self.qa_chain({"query": question})
            
            return {
                "response": result["result"],
                "sources": [doc.metadata.get("source", "Unknown") for doc in result.get("source_documents", [])]
            }
            
        except Exception as e:
            logger.error(f"❌ Failed to query vector store: {e}")
            return None
    
    def clear_documents(self) -> bool:
        """Clear all documents from the vector store."""
        try:
            if not self.vectorstore:
                logger.warning("Vector store not initialized")
                return False
            
            # Delete the collection and recreate it
            self.vectorstore.delete_collection()
            self.vectorstore = Chroma(
                persist_directory=Config.VECTOR_STORE_DIR,
                embedding_function=self.embeddings_service.get_embeddings()
            )
            
            # Reinitialize QA chain
            self._initialize_qa_chain()
            
            logger.info("✅ Vector store cleared successfully")
            return True
            
        except Exception as e:
            logger.error(f"❌ Failed to clear vector store: {e}")
            return False
    
    def is_ready(self) -> bool:
        """Check if vector store service is ready for use."""
        return self.vectorstore is not None
    
    def get_qa_chain(self):
        """Get the QA chain instance."""
        return self.qa_chain
