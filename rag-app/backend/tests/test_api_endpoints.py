"""
Unit tests for API endpoints in the RAG Application.
"""
import pytest
import json
from unittest.mock import patch, Mock, MagicMock
from fastapi.testclient import TestClient
from fastapi import UploadFile
import io

class TestHealthEndpoint:
    """Test cases for the health check endpoint."""
    
    def test_health_check_success(self, client):
        """Test successful health check."""
        response = client.get("/health")
        assert response.status_code == 200
        
        data = response.json()
        assert "status" in data
        assert "vectorstore_ready" in data
        assert "embeddings_ready" in data
        assert "llm_ready" in data
        assert "timestamp" in data
        assert data["status"] in ["healthy", "unhealthy"]

    def test_health_check_structure(self, client):
        """Test health check response structure."""
        response = client.get("/health")
        data = response.json()
        
        # Check all required fields are present
        required_fields = ["status", "vectorstore_ready", "embeddings_ready", "llm_ready", "timestamp"]
        for field in required_fields:
            assert field in data
        
        # Check data types
        assert isinstance(data["status"], str)
        assert isinstance(data["vectorstore_ready"], bool)
        assert isinstance(data["embeddings_ready"], bool)
        assert isinstance(data["llm_ready"], bool)
        assert isinstance(data["timestamp"], str)

class TestRootEndpoint:
    """Test cases for the root endpoint."""
    
    def test_root_endpoint(self, client):
        """Test root endpoint returns correct message."""
        response = client.get("/")
        assert response.status_code == 200
        
        data = response.json()
        assert data["message"] == "Cortex RAG API is running!"

class TestUploadEndpoint:
    """Test cases for the document upload endpoint."""
    
    def test_upload_no_file(self, client):
        """Test upload endpoint with no file."""
        response = client.post("/upload")
        assert response.status_code == 422  # Validation error
    
    def test_upload_invalid_file_type(self, client, sample_pdf_content):
        """Test upload with invalid file type."""
        files = {"file": ("test.txt", io.BytesIO(b"test content"), "text/plain")}
        response = client.post("/upload", files=files)
        assert response.status_code == 400
        assert "Only PDF files are supported" in response.json()["detail"]
    
    def test_upload_empty_file(self, client):
        """Test upload with empty file."""
        files = {"file": ("test.pdf", io.BytesIO(b""), "application/pdf")}
        response = client.post("/upload", files=files)
        assert response.status_code == 400
        assert "File is empty" in response.json()["detail"]
    
    def test_upload_file_too_large(self, client):
        """Test upload with file too large."""
        # Create a file larger than 50MB
        large_content = b"x" * (51 * 1024 * 1024)  # 51MB
        files = {"file": ("large.pdf", io.BytesIO(large_content), "application/pdf")}
        response = client.post("/upload", files=files)
        assert response.status_code == 413
        assert "File too large" in response.json()["detail"]
    
    @patch('main.initialize_embeddings')
    @patch('main.Chroma')
    @patch('main.PyPDFLoader')
    @patch('main.initialize_llm')
    def test_upload_success(self, mock_llm, mock_loader, mock_chroma, mock_embeddings, 
                           client, sample_pdf_content, mock_documents):
        """Test successful file upload."""
        # Setup mocks
        mock_embeddings.return_value = Mock()
        mock_loader_instance = Mock()
        mock_loader_instance.load.return_value = mock_documents
        mock_loader.return_value = mock_loader_instance
        
        mock_chroma_instance = Mock()
        mock_chroma.from_documents.return_value = mock_chroma_instance
        mock_chroma.return_value = mock_chroma_instance
        
        mock_llm.return_value = Mock()
        
        # Make request
        files = {"file": ("test.pdf", io.BytesIO(sample_pdf_content), "application/pdf")}
        response = client.post("/upload", files=files)
        
        assert response.status_code == 200
        data = response.json()
        assert data["filename"] == "test.pdf"
        assert data["status"] == "processed"
        assert "upload_time" in data
    
    @patch('main.initialize_embeddings')
    def test_upload_embeddings_not_initialized(self, mock_embeddings, client, sample_pdf_content):
        """Test upload when embeddings are not initialized."""
        mock_embeddings.return_value = None
        
        files = {"file": ("test.pdf", io.BytesIO(sample_pdf_content), "application/pdf")}
        response = client.post("/upload", files=files)
        
        assert response.status_code == 500
        assert "Embeddings not initialized" in response.json()["detail"]

class TestChatEndpoint:
    """Test cases for the chat endpoint."""
    
    def test_chat_empty_message(self, client):
        """Test chat with empty message."""
        response = client.post("/chat", json={"message": ""})
        assert response.status_code == 400
        assert "Message cannot be empty" in response.json()["detail"]
    
    def test_chat_message_too_long(self, client):
        """Test chat with message too long."""
        long_message = "x" * 1001  # 1001 characters
        response = client.post("/chat", json={"message": long_message})
        assert response.status_code == 400
        assert "Message too long" in response.json()["detail"]
    
    def test_chat_no_vectorstore(self, client):
        """Test chat when no vectorstore is available."""
        response = client.post("/chat", json={"message": "Test question"})
        assert response.status_code == 400
        assert "No documents uploaded yet" in response.json()["detail"]
    
    @patch('main.vectorstore')
    def test_chat_no_qa_chain(self, mock_vectorstore, client):
        """Test chat when QA chain is not available."""
        mock_vectorstore = Mock()  # Make vectorstore available
        
        response = client.post("/chat", json={"message": "Test question"})
        assert response.status_code == 500
        assert "LLM not available" in response.json()["detail"]
    
    @patch('main.vectorstore')
    @patch('main.qa_chain')
    def test_chat_success(self, mock_qa_chain, mock_vectorstore, client):
        """Test successful chat request."""
        # Setup mocks
        mock_vectorstore = Mock()
        mock_qa_chain.return_value = {
            "result": "Test answer",
            "source_documents": [
                Mock(metadata={"source": "test.pdf"}),
                Mock(metadata={"source": "test.pdf"})
            ]
        }
        
        response = client.post("/chat", json={"message": "Test question"})
        
        assert response.status_code == 200
        data = response.json()
        assert data["response"] == "Test answer"
        assert "session_id" in data
        assert "sources" in data
        assert isinstance(data["sources"], list)
    
    @patch('main.vectorstore')
    @patch('main.qa_chain')
    def test_chat_with_session_id(self, mock_qa_chain, mock_vectorstore, client):
        """Test chat with provided session ID."""
        # Setup mocks
        mock_vectorstore = Mock()
        mock_qa_chain.return_value = {
            "result": "Test answer",
            "source_documents": []
        }
        
        response = client.post("/chat", json={
            "message": "Test question",
            "session_id": "test-session-123"
        })
        
        assert response.status_code == 200
        data = response.json()
        assert data["session_id"] == "test-session-123"

class TestDocumentsEndpoint:
    """Test cases for the documents endpoint."""
    
    def test_list_documents_no_vectorstore(self, client):
        """Test listing documents when no vectorstore exists."""
        response = client.get("/documents")
        assert response.status_code == 200
        data = response.json()
        assert data["documents"] == []
    
    @patch('main.vectorstore')
    def test_list_documents_success(self, mock_vectorstore, client):
        """Test successful document listing."""
        mock_vectorstore = Mock()
        
        response = client.get("/documents")
        assert response.status_code == 200
        data = response.json()
        assert "documents" in data
        assert isinstance(data["documents"], list)

class TestClearDocumentsEndpoint:
    """Test cases for the clear documents endpoint."""
    
    @patch('main.vectorstore', None)
    @patch('main.qa_chain', None)
    @patch('os.path.exists')
    @patch('shutil.rmtree')
    @patch('os.makedirs')
    def test_clear_documents_success(self, mock_makedirs, mock_rmtree, mock_exists, client):
        """Test successful document clearing."""
        mock_exists.return_value = True
        
        response = client.delete("/documents")
        assert response.status_code == 200
        data = response.json()
        assert data["message"] == "All documents cleared successfully"
        
        mock_rmtree.assert_called_once_with("./db")
        mock_makedirs.assert_called_once_with("./db", exist_ok=True)
    
    @patch('main.vectorstore', None)
    @patch('main.qa_chain', None)
    @patch('os.path.exists')
    @patch('shutil.rmtree')
    @patch('os.makedirs')
    def test_clear_documents_no_db_directory(self, mock_makedirs, mock_rmtree, mock_exists, client):
        """Test clearing documents when db directory doesn't exist."""
        mock_exists.return_value = False
        
        response = client.delete("/documents")
        assert response.status_code == 200
        
        mock_rmtree.assert_not_called()
        mock_makedirs.assert_called_once_with("./db", exist_ok=True)

class TestErrorHandling:
    """Test cases for error handling."""
    
    def test_validation_error_handling(self, client):
        """Test validation error handling."""
        # Send invalid JSON
        response = client.post("/chat", data="invalid json")
        assert response.status_code == 422
    
    def test_http_exception_handling(self, client):
        """Test HTTP exception handling."""
        # This will trigger a 404 error
        response = client.get("/nonexistent-endpoint")
        assert response.status_code == 404
    
    @patch('main.vectorstore')
    @patch('main.qa_chain')
    def test_qa_chain_error_handling(self, mock_qa_chain, mock_vectorstore, client):
        """Test QA chain error handling."""
        mock_vectorstore = Mock()
        mock_qa_chain.side_effect = Exception("Test error")
        
        response = client.post("/chat", json={"message": "Test question"})
        assert response.status_code == 500
        assert "Error processing chat" in response.json()["detail"]
