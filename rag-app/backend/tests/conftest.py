"""
Pytest configuration and fixtures for RAG Application Backend tests.
"""
import pytest
import tempfile
import shutil
import os
from unittest.mock import Mock, patch, MagicMock
from fastapi.testclient import TestClient
from fastapi import UploadFile
import io

# Import the main app
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from main import app

@pytest.fixture(scope="session")
def test_db_dir():
    """Create a temporary directory for test database."""
    temp_dir = tempfile.mkdtemp()
    yield temp_dir
    shutil.rmtree(temp_dir, ignore_errors=True)

@pytest.fixture
def client():
    """Create a test client for the FastAPI app."""
    return TestClient(app)

@pytest.fixture
def mock_embeddings():
    """Mock embeddings model."""
    mock_emb = Mock()
    mock_emb.embed_documents.return_value = [[0.1, 0.2, 0.3] for _ in range(5)]
    mock_emb.embed_query.return_value = [0.1, 0.2, 0.3]
    return mock_emb

@pytest.fixture
def mock_llm():
    """Mock LLM model."""
    mock_llm = Mock()
    mock_llm.invoke.return_value = Mock(content="Test response from LLM")
    return mock_llm

@pytest.fixture
def mock_vectorstore():
    """Mock vectorstore."""
    mock_vs = Mock()
    mock_vs.add_documents.return_value = ["doc1", "doc2"]
    mock_vs.as_retriever.return_value = Mock()
    mock_vs.similarity_search.return_value = [
        Mock(page_content="Test content 1", metadata={"source": "test.pdf"}),
        Mock(page_content="Test content 2", metadata={"source": "test.pdf"})
    ]
    return mock_vs

@pytest.fixture
def mock_qa_chain():
    """Mock QA chain."""
    mock_chain = Mock()
    mock_chain.return_value = {
        "result": "Test answer from QA chain",
        "source_documents": [
            Mock(metadata={"source": "test.pdf"}),
            Mock(metadata={"source": "test.pdf"})
        ]
    }
    return mock_chain

@pytest.fixture
def sample_pdf_content():
    """Create sample PDF content for testing."""
    return b"%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n72 720 Td\n(Test PDF Content) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000204 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n297\n%%EOF"

@pytest.fixture
def sample_upload_file(sample_pdf_content):
    """Create a sample upload file for testing."""
    return UploadFile(
        file=io.BytesIO(sample_pdf_content),
        filename="test.pdf",
        content_type="application/pdf"
    )

@pytest.fixture
def mock_documents():
    """Mock document objects."""
    return [
        Mock(
            page_content="This is test content from document 1.",
            metadata={"source": "test1.pdf", "page": 1}
        ),
        Mock(
            page_content="This is test content from document 2.",
            metadata={"source": "test2.pdf", "page": 1}
        )
    ]

@pytest.fixture(autouse=True)
def reset_global_state():
    """Reset global state before each test."""
    # Reset global variables
    import main
    main.vectorstore = None
    main.qa_chain = None
    main.embeddings = None
    yield
    # Cleanup after test
    main.vectorstore = None
    main.qa_chain = None
    main.embeddings = None

@pytest.fixture
def mock_environment():
    """Mock environment variables."""
    with patch.dict(os.environ, {
        'HUGGINGFACEHUB_API_TOKEN': 'test_token_12345'
    }):
        yield

@pytest.fixture
def mock_chroma():
    """Mock ChromaDB operations."""
    with patch('main.Chroma') as mock_chroma_class:
        mock_instance = Mock()
        mock_chroma_class.from_documents.return_value = mock_instance
        mock_chroma_class.return_value = mock_instance
        yield mock_instance

@pytest.fixture
def mock_pypdf_loader():
    """Mock PyPDFLoader."""
    with patch('main.PyPDFLoader') as mock_loader_class:
        mock_loader = Mock()
        mock_loader.load.return_value = [
            Mock(page_content="Test PDF content", metadata={"source": "test.pdf"})
        ]
        mock_loader_class.return_value = mock_loader
        yield mock_loader
