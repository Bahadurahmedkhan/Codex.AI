"""
Integration tests for the RAG Application Backend.
These tests validate the complete flow from API endpoints to LLM responses.
"""
import pytest
import tempfile
import shutil
import os
from unittest.mock import patch, Mock, MagicMock
from fastapi.testclient import TestClient
from fastapi import UploadFile
import io

# Import the main app
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from main import app

class TestDocumentUploadToChatFlow:
    """Integration tests for the complete document upload to chat flow."""
    
    @patch('main.initialize_embeddings')
    @patch('main.Chroma')
    @patch('main.PyPDFLoader')
    @patch('main.initialize_llm')
    @patch('main.RetrievalQA')
    def test_complete_upload_and_chat_flow(self, mock_qa_class, mock_llm, 
                                         mock_loader, mock_chroma, mock_embeddings):
        """Test complete flow from document upload to chat response."""
        client = TestClient(app)
        
        # Setup mocks
        mock_embeddings.return_value = Mock()
        
        mock_documents = [
            Mock(page_content="This is a test document about machine learning.", 
                 metadata={"source": "test.pdf", "page": 1}),
            Mock(page_content="Machine learning is a subset of artificial intelligence.", 
                 metadata={"source": "test.pdf", "page": 2})
        ]
        mock_loader_instance = Mock()
        mock_loader_instance.load.return_value = mock_documents
        mock_loader.return_value = mock_loader_instance
        
        mock_vectorstore = Mock()
        mock_chroma.from_documents.return_value = mock_vectorstore
        mock_chroma.return_value = mock_vectorstore
        
        mock_llm_instance = Mock()
        mock_llm.return_value = mock_llm_instance
        
        mock_qa_chain = Mock()
        mock_qa_chain.return_value = {
            "result": "Machine learning is a subset of artificial intelligence that focuses on algorithms.",
            "source_documents": [
                Mock(metadata={"source": "test.pdf"}),
                Mock(metadata={"source": "test.pdf"})
            ]
        }
        mock_qa_class.from_chain_type.return_value = mock_qa_chain
        
        # Create sample PDF content
        sample_pdf = b"%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Test PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000204 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n297\n%%EOF"
        
        # Step 1: Upload document
        files = {"file": ("test.pdf", io.BytesIO(sample_pdf), "application/pdf")}
        upload_response = client.post("/upload", files=files)
        
        assert upload_response.status_code == 200
        upload_data = upload_response.json()
        assert upload_data["filename"] == "test.pdf"
        assert upload_data["status"] == "processed"
        
        # Step 2: Send chat message
        chat_response = client.post("/chat", json={
            "message": "What is machine learning?",
            "session_id": "test-session-123"
        })
        
        assert chat_response.status_code == 200
        chat_data = chat_response.json()
        assert "Machine learning is a subset" in chat_data["response"]
        assert chat_data["session_id"] == "test-session-123"
        assert len(chat_data["sources"]) > 0
        
        # Verify mocks were called correctly
        mock_embeddings.assert_called_once()
        mock_loader.assert_called_once()
        mock_chroma.from_documents.assert_called_once()
        mock_llm.assert_called_once()
        mock_qa_class.from_chain_type.assert_called_once()
        mock_qa_chain.assert_called_once_with({"query": "What is machine learning?"})

class TestHealthCheckIntegration:
    """Integration tests for health check endpoint."""
    
    def test_health_check_with_initialized_components(self):
        """Test health check when components are initialized."""
        client = TestClient(app)
        
        with patch('main.vectorstore', Mock()), \
             patch('main.embeddings', Mock()), \
             patch('main.qa_chain', Mock()):
            
            response = client.get("/health")
            assert response.status_code == 200
            
            data = response.json()
            assert data["status"] == "healthy"
            assert data["vectorstore_ready"] is True
            assert data["embeddings_ready"] is True
            assert data["llm_ready"] is True
    
    def test_health_check_with_uninitialized_components(self):
        """Test health check when components are not initialized."""
        client = TestClient(app)
        
        with patch('main.vectorstore', None), \
             patch('main.embeddings', None), \
             patch('main.qa_chain', None):
            
            response = client.get("/health")
            assert response.status_code == 200
            
            data = response.json()
            assert data["status"] == "unhealthy"
            assert data["vectorstore_ready"] is False
            assert data["embeddings_ready"] is False
            assert data["llm_ready"] is False

class TestErrorHandlingIntegration:
    """Integration tests for error handling across the application."""
    
    def test_upload_error_propagation(self):
        """Test that upload errors are properly handled and propagated."""
        client = TestClient(app)
        
        with patch('main.initialize_embeddings', side_effect=Exception("Embeddings error")):
            files = {"file": ("test.pdf", io.BytesIO(b"test content"), "application/pdf")}
            response = client.post("/upload", files=files)
            
            assert response.status_code == 500
            assert "Error processing document" in response.json()["detail"]
    
    def test_chat_error_propagation(self):
        """Test that chat errors are properly handled and propagated."""
        client = TestClient(app)
        
        with patch('main.vectorstore', Mock()), \
             patch('main.qa_chain', side_effect=Exception("LLM error")):
            
            response = client.post("/chat", json={"message": "Test question"})
            
            assert response.status_code == 500
            assert "Error processing chat" in response.json()["detail"]
    
    def test_validation_error_handling(self):
        """Test validation error handling across endpoints."""
        client = TestClient(app)
        
        # Test invalid file type
        files = {"file": ("test.txt", io.BytesIO(b"test content"), "text/plain")}
        response = client.post("/upload", files=files)
        assert response.status_code == 400
        
        # Test empty message
        response = client.post("/chat", json={"message": ""})
        assert response.status_code == 400
        
        # Test missing required fields
        response = client.post("/chat", json={})
        assert response.status_code == 422

class TestDocumentManagementIntegration:
    """Integration tests for document management operations."""
    
    @patch('main.vectorstore', Mock())
    @patch('main.qa_chain', Mock())
    def test_document_listing_integration(self):
        """Test document listing with vectorstore available."""
        client = TestClient(app)
        
        response = client.get("/documents")
        assert response.status_code == 200
        
        data = response.json()
        assert "documents" in data
        assert isinstance(data["documents"], list)
    
    @patch('main.vectorstore', None)
    @patch('main.qa_chain', None)
    @patch('os.path.exists')
    @patch('shutil.rmtree')
    @patch('os.makedirs')
    def test_document_clearing_integration(self, mock_makedirs, mock_rmtree, mock_exists):
        """Test document clearing integration."""
        client = TestClient(app)
        mock_exists.return_value = True
        
        response = client.delete("/documents")
        assert response.status_code == 200
        
        data = response.json()
        assert data["message"] == "All documents cleared successfully"
        
        mock_rmtree.assert_called_once_with("./db")
        mock_makedirs.assert_called_once_with("./db", exist_ok=True)

class TestSessionManagementIntegration:
    """Integration tests for session management."""
    
    @patch('main.vectorstore', Mock())
    @patch('main.qa_chain')
    def test_session_id_handling(self, mock_qa_chain):
        """Test session ID handling across chat requests."""
        client = TestClient(app)
        
        mock_qa_chain.return_value = {
            "result": "Test response",
            "source_documents": []
        }
        
        # Test with provided session ID
        response1 = client.post("/chat", json={
            "message": "Hello",
            "session_id": "custom-session-123"
        })
        
        assert response1.status_code == 200
        data1 = response1.json()
        assert data1["session_id"] == "custom-session-123"
        
        # Test without session ID (should generate new one)
        response2 = client.post("/chat", json={"message": "Hello again"})
        
        assert response2.status_code == 200
        data2 = response2.json()
        assert data2["session_id"] != "custom-session-123"
        assert len(data2["session_id"]) > 0

class TestConcurrentOperationsIntegration:
    """Integration tests for concurrent operations."""
    
    @patch('main.initialize_embeddings')
    @patch('main.Chroma')
    @patch('main.PyPDFLoader')
    def test_concurrent_uploads(self, mock_loader, mock_chroma, mock_embeddings):
        """Test handling of concurrent document uploads."""
        client = TestClient(app)
        
        # Setup mocks
        mock_embeddings.return_value = Mock()
        mock_loader_instance = Mock()
        mock_loader_instance.load.return_value = [
            Mock(page_content="Test content", metadata={"source": "test.pdf"})
        ]
        mock_loader.return_value = mock_loader_instance
        
        mock_vectorstore = Mock()
        mock_chroma.from_documents.return_value = mock_vectorstore
        mock_chroma.return_value = mock_vectorstore
        
        # Create sample PDF content
        sample_pdf = b"%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Test PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000204 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n297\n%%EOF"
        
        # Simulate concurrent uploads
        files1 = {"file": ("test1.pdf", io.BytesIO(sample_pdf), "application/pdf")}
        files2 = {"file": ("test2.pdf", io.BytesIO(sample_pdf), "application/pdf")}
        
        response1 = client.post("/upload", files=files1)
        response2 = client.post("/upload", files=files2)
        
        # Both should succeed
        assert response1.status_code == 200
        assert response2.status_code == 200
        
        data1 = response1.json()
        data2 = response2.json()
        
        assert data1["filename"] == "test1.pdf"
        assert data2["filename"] == "test2.pdf"

class TestPerformanceIntegration:
    """Integration tests for performance characteristics."""
    
    @patch('main.vectorstore', Mock())
    @patch('main.qa_chain')
    def test_large_message_handling(self, mock_qa_chain):
        """Test handling of large messages."""
        client = TestClient(app)
        
        mock_qa_chain.return_value = {
            "result": "Test response",
            "source_documents": []
        }
        
        # Test message at the limit (1000 characters)
        large_message = "A" * 1000
        response = client.post("/chat", json={"message": large_message})
        
        assert response.status_code == 200
        
        # Test message over the limit
        oversized_message = "A" * 1001
        response = client.post("/chat", json={"message": oversized_message})
        
        assert response.status_code == 400
        assert "Message too long" in response.json()["detail"]
    
    @patch('main.vectorstore', Mock())
    @patch('main.qa_chain')
    def test_multiple_chat_requests(self, mock_qa_chain):
        """Test handling of multiple chat requests."""
        client = TestClient(app)
        
        mock_qa_chain.return_value = {
            "result": "Test response",
            "source_documents": []
        }
        
        # Send multiple chat requests
        for i in range(5):
            response = client.post("/chat", json={"message": f"Question {i}"})
            assert response.status_code == 200
            
            data = response.json()
            assert data["response"] == "Test response"

class TestDataPersistenceIntegration:
    """Integration tests for data persistence."""
    
    @patch('main.initialize_embeddings')
    @patch('main.Chroma')
    @patch('main.PyPDFLoader')
    def test_vectorstore_persistence(self, mock_loader, mock_chroma, mock_embeddings):
        """Test that vectorstore data persists across requests."""
        client = TestClient(app)
        
        # Setup mocks
        mock_embeddings.return_value = Mock()
        mock_loader_instance = Mock()
        mock_loader_instance.load.return_value = [
            Mock(page_content="Test content", metadata={"source": "test.pdf"})
        ]
        mock_loader.return_value = mock_loader_instance
        
        mock_vectorstore = Mock()
        mock_chroma.from_documents.return_value = mock_vectorstore
        mock_chroma.return_value = mock_vectorstore
        
        # Create sample PDF content
        sample_pdf = b"%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Test PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000204 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n297\n%%EOF"
        
        # Upload document
        files = {"file": ("test.pdf", io.BytesIO(sample_pdf), "application/pdf")}
        upload_response = client.post("/upload", files=files)
        assert upload_response.status_code == 200
        
        # Verify vectorstore was created with persist_directory
        mock_chroma.from_documents.assert_called_once()
        call_args = mock_chroma.from_documents.call_args
        assert call_args[1]["persist_directory"] == "./db"
