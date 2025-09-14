"""
Unit tests for Pydantic models in the RAG Application.
"""
import pytest
from datetime import datetime
from pydantic import ValidationError

# Import models from main
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from main import ChatMessage, ChatResponse, DocumentInfo, ErrorResponse, HealthResponse

class TestChatMessage:
    """Test cases for ChatMessage model."""
    
    def test_chat_message_valid(self):
        """Test valid ChatMessage creation."""
        message = ChatMessage(message="Hello, how are you?")
        assert message.message == "Hello, how are you?"
        assert message.session_id is None
    
    def test_chat_message_with_session_id(self):
        """Test ChatMessage with session ID."""
        message = ChatMessage(
            message="Hello, how are you?",
            session_id="session-123"
        )
        assert message.message == "Hello, how are you?"
        assert message.session_id == "session-123"
    
    def test_chat_message_empty_message(self):
        """Test ChatMessage with empty message."""
        with pytest.raises(ValidationError):
            ChatMessage(message="")
    
    def test_chat_message_missing_message(self):
        """Test ChatMessage with missing message."""
        with pytest.raises(ValidationError):
            ChatMessage()
    
    def test_chat_message_invalid_types(self):
        """Test ChatMessage with invalid types."""
        with pytest.raises(ValidationError):
            ChatMessage(message=123)  # Should be string
        
        with pytest.raises(ValidationError):
            ChatMessage(message="test", session_id=123)  # session_id should be string

class TestChatResponse:
    """Test cases for ChatResponse model."""
    
    def test_chat_response_valid(self):
        """Test valid ChatResponse creation."""
        response = ChatResponse(
            response="This is a test response",
            session_id="session-123"
        )
        assert response.response == "This is a test response"
        assert response.session_id == "session-123"
        assert response.sources == []
    
    def test_chat_response_with_sources(self):
        """Test ChatResponse with sources."""
        sources = ["source1.pdf", "source2.pdf"]
        response = ChatResponse(
            response="This is a test response",
            session_id="session-123",
            sources=sources
        )
        assert response.response == "This is a test response"
        assert response.session_id == "session-123"
        assert response.sources == sources
    
    def test_chat_response_missing_required_fields(self):
        """Test ChatResponse with missing required fields."""
        with pytest.raises(ValidationError):
            ChatResponse(response="test")  # Missing session_id
        
        with pytest.raises(ValidationError):
            ChatResponse(session_id="session-123")  # Missing response
    
    def test_chat_response_invalid_types(self):
        """Test ChatResponse with invalid types."""
        with pytest.raises(ValidationError):
            ChatResponse(
                response=123,  # Should be string
                session_id="session-123"
            )
        
        with pytest.raises(ValidationError):
            ChatResponse(
                response="test",
                session_id=123  # Should be string
            )
        
        with pytest.raises(ValidationError):
            ChatResponse(
                response="test",
                session_id="session-123",
                sources="not a list"  # Should be list
            )

class TestDocumentInfo:
    """Test cases for DocumentInfo model."""
    
    def test_document_info_valid(self):
        """Test valid DocumentInfo creation."""
        doc_info = DocumentInfo(
            filename="test.pdf",
            upload_time="2024-01-01T12:00:00",
            status="processed"
        )
        assert doc_info.filename == "test.pdf"
        assert doc_info.upload_time == "2024-01-01T12:00:00"
        assert doc_info.status == "processed"
    
    def test_document_info_missing_fields(self):
        """Test DocumentInfo with missing fields."""
        with pytest.raises(ValidationError):
            DocumentInfo(filename="test.pdf")  # Missing upload_time and status
        
        with pytest.raises(ValidationError):
            DocumentInfo(
                filename="test.pdf",
                upload_time="2024-01-01T12:00:00"
            )  # Missing status
    
    def test_document_info_invalid_types(self):
        """Test DocumentInfo with invalid types."""
        with pytest.raises(ValidationError):
            DocumentInfo(
                filename=123,  # Should be string
                upload_time="2024-01-01T12:00:00",
                status="processed"
            )
        
        with pytest.raises(ValidationError):
            DocumentInfo(
                filename="test.pdf",
                upload_time=123,  # Should be string
                status="processed"
            )
        
        with pytest.raises(ValidationError):
            DocumentInfo(
                filename="test.pdf",
                upload_time="2024-01-01T12:00:00",
                status=123  # Should be string
            )

class TestErrorResponse:
    """Test cases for ErrorResponse model."""
    
    def test_error_response_valid(self):
        """Test valid ErrorResponse creation."""
        error = ErrorResponse(
            error="Test Error",
            detail="This is a test error detail",
            timestamp="2024-01-01T12:00:00",
            request_id="req-123"
        )
        assert error.error == "Test Error"
        assert error.detail == "This is a test error detail"
        assert error.timestamp == "2024-01-01T12:00:00"
        assert error.request_id == "req-123"
    
    def test_error_response_missing_fields(self):
        """Test ErrorResponse with missing fields."""
        with pytest.raises(ValidationError):
            ErrorResponse(error="Test Error")  # Missing other fields
        
        with pytest.raises(ValidationError):
            ErrorResponse(
                error="Test Error",
                detail="Test detail"
            )  # Missing timestamp and request_id
    
    def test_error_response_invalid_types(self):
        """Test ErrorResponse with invalid types."""
        with pytest.raises(ValidationError):
            ErrorResponse(
                error=123,  # Should be string
                detail="Test detail",
                timestamp="2024-01-01T12:00:00",
                request_id="req-123"
            )
        
        with pytest.raises(ValidationError):
            ErrorResponse(
                error="Test Error",
                detail=123,  # Should be string
                timestamp="2024-01-01T12:00:00",
                request_id="req-123"
            )

class TestHealthResponse:
    """Test cases for HealthResponse model."""
    
    def test_health_response_valid(self):
        """Test valid HealthResponse creation."""
        health = HealthResponse(
            status="healthy",
            vectorstore_ready=True,
            embeddings_ready=True,
            llm_ready=True,
            timestamp="2024-01-01T12:00:00"
        )
        assert health.status == "healthy"
        assert health.vectorstore_ready is True
        assert health.embeddings_ready is True
        assert health.llm_ready is True
        assert health.timestamp == "2024-01-01T12:00:00"
    
    def test_health_response_unhealthy(self):
        """Test HealthResponse for unhealthy status."""
        health = HealthResponse(
            status="unhealthy",
            vectorstore_ready=False,
            embeddings_ready=False,
            llm_ready=False,
            timestamp="2024-01-01T12:00:00"
        )
        assert health.status == "unhealthy"
        assert health.vectorstore_ready is False
        assert health.embeddings_ready is False
        assert health.llm_ready is False
    
    def test_health_response_missing_fields(self):
        """Test HealthResponse with missing fields."""
        with pytest.raises(ValidationError):
            HealthResponse(status="healthy")  # Missing other fields
        
        with pytest.raises(ValidationError):
            HealthResponse(
                status="healthy",
                vectorstore_ready=True
            )  # Missing other fields
    
    def test_health_response_invalid_types(self):
        """Test HealthResponse with invalid types."""
        with pytest.raises(ValidationError):
            HealthResponse(
                status=123,  # Should be string
                vectorstore_ready=True,
                embeddings_ready=True,
                llm_ready=True,
                timestamp="2024-01-01T12:00:00"
            )
        
        with pytest.raises(ValidationError):
            HealthResponse(
                status="healthy",
                vectorstore_ready="yes",  # Should be boolean
                embeddings_ready=True,
                llm_ready=True,
                timestamp="2024-01-01T12:00:00"
            )

class TestModelSerialization:
    """Test cases for model serialization."""
    
    def test_chat_message_serialization(self):
        """Test ChatMessage serialization to dict."""
        message = ChatMessage(
            message="Hello",
            session_id="session-123"
        )
        data = message.dict()
        
        assert data["message"] == "Hello"
        assert data["session_id"] == "session-123"
    
    def test_chat_response_serialization(self):
        """Test ChatResponse serialization to dict."""
        response = ChatResponse(
            response="Test response",
            session_id="session-123",
            sources=["source1.pdf"]
        )
        data = response.dict()
        
        assert data["response"] == "Test response"
        assert data["session_id"] == "session-123"
        assert data["sources"] == ["source1.pdf"]
    
    def test_document_info_serialization(self):
        """Test DocumentInfo serialization to dict."""
        doc_info = DocumentInfo(
            filename="test.pdf",
            upload_time="2024-01-01T12:00:00",
            status="processed"
        )
        data = doc_info.dict()
        
        assert data["filename"] == "test.pdf"
        assert data["upload_time"] == "2024-01-01T12:00:00"
        assert data["status"] == "processed"
    
    def test_error_response_serialization(self):
        """Test ErrorResponse serialization to dict."""
        error = ErrorResponse(
            error="Test Error",
            detail="Test detail",
            timestamp="2024-01-01T12:00:00",
            request_id="req-123"
        )
        data = error.dict()
        
        assert data["error"] == "Test Error"
        assert data["detail"] == "Test detail"
        assert data["timestamp"] == "2024-01-01T12:00:00"
        assert data["request_id"] == "req-123"
    
    def test_health_response_serialization(self):
        """Test HealthResponse serialization to dict."""
        health = HealthResponse(
            status="healthy",
            vectorstore_ready=True,
            embeddings_ready=True,
            llm_ready=True,
            timestamp="2024-01-01T12:00:00"
        )
        data = health.dict()
        
        assert data["status"] == "healthy"
        assert data["vectorstore_ready"] is True
        assert data["embeddings_ready"] is True
        assert data["llm_ready"] is True
        assert data["timestamp"] == "2024-01-01T12:00:00"
