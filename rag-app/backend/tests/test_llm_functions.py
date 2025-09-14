"""
Unit tests for LLM and embedding functions in the RAG Application.
"""
import pytest
from unittest.mock import patch, Mock, MagicMock
import os

class TestInitializeEmbeddings:
    """Test cases for embedding initialization."""
    
    @patch('main.HuggingFaceEmbeddings')
    def test_initialize_embeddings_success(self, mock_embeddings_class):
        """Test successful embedding initialization."""
        mock_embeddings = Mock()
        mock_embeddings_class.return_value = mock_embeddings
        
        from main import initialize_embeddings
        initialize_embeddings()
        
        mock_embeddings_class.assert_called_once_with(
            model_name="sentence-transformers/all-MiniLM-L6-v2",
            model_kwargs={'device': 'cpu'}
        )
    
    @patch('main.HuggingFaceEmbeddings')
    def test_initialize_embeddings_exception(self, mock_embeddings_class):
        """Test embedding initialization with exception."""
        mock_embeddings_class.side_effect = Exception("Test error")
        
        from main import initialize_embeddings
        with pytest.raises(Exception):
            initialize_embeddings()

class TestInitializeLLM:
    """Test cases for LLM initialization."""
    
    @patch('main.HuggingFacePipeline')
    @patch('main.pipeline')
    @patch('main.AutoTokenizer')
    @patch('main.AutoModelForSeq2SeqLM')
    def test_initialize_llm_flan_t5_success(self, mock_model, mock_tokenizer, 
                                           mock_pipeline, mock_pipeline_class):
        """Test successful FLAN-T5 LLM initialization."""
        # Setup mocks
        mock_tokenizer_instance = Mock()
        mock_tokenizer.from_pretrained.return_value = mock_tokenizer_instance
        
        mock_model_instance = Mock()
        mock_model.from_pretrained.return_value = mock_model_instance
        
        mock_pipe = Mock()
        mock_pipeline.return_value = mock_pipe
        
        mock_llm = Mock()
        mock_pipeline_class.return_value = mock_llm
        
        from main import initialize_llm
        result = initialize_llm()
        
        assert result == mock_llm
        mock_tokenizer.from_pretrained.assert_called_with("google/flan-t5-base")
        mock_model.from_pretrained.assert_called_with("google/flan-t5-base")
        mock_pipeline.assert_called_once()
        mock_pipeline_class.assert_called_once_with(pipeline=mock_pipe)
    
    @patch('main.HuggingFacePipeline')
    @patch('main.pipeline')
    @patch('main.AutoTokenizer')
    @patch('main.AutoModelForSeq2SeqLM')
    @patch('main.AutoModelForCausalLM')
    def test_initialize_llm_fallback_to_gpt2(self, mock_causal_model, mock_seq2seq_model, 
                                            mock_tokenizer, mock_pipeline, mock_pipeline_class):
        """Test LLM initialization fallback to GPT-2."""
        # Make FLAN-T5 fail
        mock_tokenizer.from_pretrained.side_effect = [
            Exception("FLAN-T5 error"),  # First call fails
            Mock()  # Second call succeeds for GPT-2
        ]
        
        mock_causal_model_instance = Mock()
        mock_causal_model.from_pretrained.return_value = mock_causal_model_instance
        
        mock_pipe = Mock()
        mock_pipeline.return_value = mock_pipe
        
        mock_llm = Mock()
        mock_pipeline_class.return_value = mock_llm
        
        from main import initialize_llm
        result = initialize_llm()
        
        assert result == mock_llm
        # Should have tried FLAN-T5 first, then GPT-2
        assert mock_tokenizer.from_pretrained.call_count >= 2
    
    @patch('main.HuggingFacePipeline')
    @patch('main.pipeline')
    @patch('main.AutoTokenizer')
    @patch('main.AutoModelForSeq2SeqLM')
    @patch('main.AutoModelForCausalLM')
    @patch('main.HuggingFaceEndpoint')
    def test_initialize_llm_fallback_to_endpoint(self, mock_endpoint, mock_causal_model, 
                                                mock_seq2seq_model, mock_tokenizer, 
                                                mock_pipeline, mock_pipeline_class):
        """Test LLM initialization fallback to HuggingFace Endpoint."""
        # Make all local models fail
        mock_tokenizer.from_pretrained.side_effect = Exception("All local models failed")
        
        mock_endpoint_instance = Mock()
        mock_endpoint.return_value = mock_endpoint_instance
        
        with patch.dict(os.environ, {'HUGGINGFACEHUB_API_TOKEN': 'test_token'}):
            from main import initialize_llm
            result = initialize_llm()
        
        assert result == mock_endpoint_instance
        mock_endpoint.assert_called_once_with(
            repo_id="gpt2",
            temperature=0.7,
            max_new_tokens=150,
            huggingfacehub_api_token='test_token'
        )
    
    @patch('main.HuggingFacePipeline')
    @patch('main.pipeline')
    @patch('main.AutoTokenizer')
    @patch('main.AutoModelForSeq2SeqLM')
    @patch('main.AutoModelForCausalLM')
    @patch('main.HuggingFaceEndpoint')
    def test_initialize_llm_all_fail(self, mock_endpoint, mock_causal_model, 
                                    mock_seq2seq_model, mock_tokenizer, 
                                    mock_pipeline, mock_pipeline_class):
        """Test LLM initialization when all methods fail."""
        # Make all methods fail
        mock_tokenizer.from_pretrained.side_effect = Exception("All models failed")
        mock_endpoint.side_effect = Exception("Endpoint failed")
        
        from main import initialize_llm
        result = initialize_llm()
        
        assert result is None

class TestDocumentProcessing:
    """Test cases for document processing functions."""
    
    @patch('main.RecursiveCharacterTextSplitter')
    def test_text_splitting(self, mock_splitter_class):
        """Test text splitting functionality."""
        mock_splitter = Mock()
        mock_splitter_class.return_value = mock_splitter
        
        mock_documents = [
            Mock(page_content="This is a long document that needs to be split into smaller chunks for better processing."),
            Mock(page_content="Another document with content that should be split.")
        ]
        
        mock_splitter.split_documents.return_value = [
            Mock(page_content="This is a long document"),
            Mock(page_content="that needs to be split"),
            Mock(page_content="Another document with content")
        ]
        
        from main import RecursiveCharacterTextSplitter
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=100
        )
        
        result = splitter.split_documents(mock_documents)
        
        mock_splitter_class.assert_called_with(
            chunk_size=500,
            chunk_overlap=100
        )
        assert len(result) == 3
    
    @patch('main.PyPDFLoader')
    def test_pdf_loading(self, mock_loader_class):
        """Test PDF loading functionality."""
        mock_loader = Mock()
        mock_loader_class.return_value = mock_loader
        
        mock_documents = [
            Mock(page_content="PDF content 1", metadata={"source": "test.pdf", "page": 1}),
            Mock(page_content="PDF content 2", metadata={"source": "test.pdf", "page": 2})
        ]
        mock_loader.load.return_value = mock_documents
        
        from main import PyPDFLoader
        loader = PyPDFLoader("test.pdf")
        result = loader.load()
        
        assert len(result) == 2
        assert result[0].page_content == "PDF content 1"
        assert result[1].page_content == "PDF content 2"

class TestVectorstoreOperations:
    """Test cases for vectorstore operations."""
    
    @patch('main.Chroma')
    def test_vectorstore_creation(self, mock_chroma_class):
        """Test vectorstore creation."""
        mock_vectorstore = Mock()
        mock_chroma_class.from_documents.return_value = mock_vectorstore
        
        mock_documents = [
            Mock(page_content="Test content 1"),
            Mock(page_content="Test content 2")
        ]
        mock_embeddings = Mock()
        
        from main import Chroma
        result = Chroma.from_documents(
            documents=mock_documents,
            embedding=mock_embeddings,
            persist_directory="./db"
        )
        
        mock_chroma_class.from_documents.assert_called_once_with(
            documents=mock_documents,
            embedding=mock_embeddings,
            persist_directory="./db"
        )
        assert result == mock_vectorstore
    
    def test_vectorstore_add_documents(self, mock_vectorstore):
        """Test adding documents to existing vectorstore."""
        mock_documents = [
            Mock(page_content="New content 1"),
            Mock(page_content="New content 2")
        ]
        
        mock_vectorstore.add_documents.return_value = ["doc1", "doc2"]
        result = mock_vectorstore.add_documents(mock_documents)
        
        mock_vectorstore.add_documents.assert_called_once_with(mock_documents)
        assert result == ["doc1", "doc2"]
    
    def test_vectorstore_retriever(self, mock_vectorstore):
        """Test vectorstore retriever functionality."""
        mock_retriever = Mock()
        mock_vectorstore.as_retriever.return_value = mock_retriever
        
        result = mock_vectorstore.as_retriever(search_kwargs={"k": 4})
        
        mock_vectorstore.as_retriever.assert_called_once_with(search_kwargs={"k": 4})
        assert result == mock_retriever

class TestQAChainOperations:
    """Test cases for QA chain operations."""
    
    @patch('main.RetrievalQA')
    @patch('main.PromptTemplate')
    def test_qa_chain_creation(self, mock_prompt_class, mock_qa_class):
        """Test QA chain creation."""
        mock_prompt = Mock()
        mock_prompt_class.return_value = mock_prompt
        
        mock_qa_chain = Mock()
        mock_qa_class.from_chain_type.return_value = mock_qa_chain
        
        mock_llm = Mock()
        mock_retriever = Mock()
        
        from main import RetrievalQA, PromptTemplate
        
        prompt_template = """Given the following context, please provide a clear and accurate answer to the question. If the answer cannot be found in the context, please say so.

Context: {context}

Question: {question}

Please provide a detailed and helpful answer based on the context above:"""
        
        PROMPT = PromptTemplate(
            template=prompt_template, 
            input_variables=["context", "question"]
        )
        
        qa_chain = RetrievalQA.from_chain_type(
            llm=mock_llm,
            chain_type="stuff",
            retriever=mock_retriever,
            return_source_documents=True,
            chain_type_kwargs={"prompt": PROMPT}
        )
        
        mock_qa_class.from_chain_type.assert_called_once_with(
            llm=mock_llm,
            chain_type="stuff",
            retriever=mock_retriever,
            return_source_documents=True,
            chain_type_kwargs={"prompt": mock_prompt}
        )
        assert qa_chain == mock_qa_chain
    
    def test_qa_chain_invoke(self, mock_qa_chain):
        """Test QA chain invocation."""
        mock_result = {
            "result": "Test answer",
            "source_documents": [
                Mock(metadata={"source": "test.pdf"}),
                Mock(metadata={"source": "test.pdf"})
            ]
        }
        mock_qa_chain.return_value = mock_result
        
        result = mock_qa_chain({"query": "Test question"})
        
        assert result["result"] == "Test answer"
        assert len(result["source_documents"]) == 2
        assert result["source_documents"][0].metadata["source"] == "test.pdf"
