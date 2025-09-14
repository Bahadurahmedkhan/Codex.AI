# Codex.AI - Advanced RAG Document Assistant

[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://python.org)
[![React](https://img.shields.io/badge/React-18.2.0-blue.svg)](https://reactjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104.1-green.svg)](https://fastapi.tiangolo.com)
[![LangChain](https://img.shields.io/badge/LangChain-0.1.0-orange.svg)](https://langchain.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Codex.AI** is a sophisticated Retrieval-Augmented Generation (RAG) application that allows users to upload PDF documents and interact with them through an intelligent chat interface. Built with modern web technologies, it provides accurate, source-based responses using local AI models and vector databases.

## 🌟 Features

### Core Functionality
- 📄 **PDF Document Processing**: Upload and process PDF documents with intelligent text extraction
- 🤖 **AI-Powered Chat**: Interactive chat interface powered by local LLM models
- 🔍 **RAG Pipeline**: Advanced Retrieval-Augmented Generation for accurate, contextual responses
- 💾 **Persistent Storage**: ChromaDB for local, persistent vector storage
- 🎨 **Modern UI**: Beautiful, responsive React frontend with dark/light themes
- 🔒 **Privacy-Focused**: Everything runs locally on your machine

### Advanced Features
- 🧪 **Comprehensive Testing**: Full test suite with unit, integration, and performance tests
- 📊 **Error Handling**: Robust error handling with detailed user feedback
- 🚀 **Performance Optimized**: Optimized for speed and memory efficiency
- 🔧 **Modular Architecture**: Clean separation of concerns with service-based architecture
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- 🌙 **Theme Support**: Dark and light theme support with user preferences

## 🏗️ Architecture

### Technology Stack

#### Backend
- **FastAPI**: Modern, fast web framework for building APIs
- **LangChain**: Framework for developing applications powered by language models
- **ChromaDB**: Open-source vector database for embeddings
- **Hugging Face Transformers**: State-of-the-art natural language processing
- **PyPDF**: PDF processing and text extraction
- **Uvicorn**: Lightning-fast ASGI server

#### Frontend
- **React 18**: Modern React with hooks and concurrent features
- **Vite**: Next-generation frontend build tool
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: Promise-based HTTP client
- **Vitest**: Fast unit testing framework

#### AI/ML Components
- **Embeddings**: Hugging Face all-MiniLM-L6-v2 model
- **LLM**: Local FLAN-T5 models with fallback to GPT-2
- **Vector Search**: ChromaDB with similarity search
- **Text Processing**: Recursive character text splitting

## 🚀 Quick Start

### Prerequisites

1. **Python 3.8+** installed
2. **Node.js 16+** and npm installed
3. **Hugging Face API Token** (free account required)

### 1. Clone the Repository

```bash
git clone https://github.com/Bahadurahmedkhan/Codex.AI.git
cd Codex.AI
```

### 2. Backend Setup

```bash
cd rag-app/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file with your Hugging Face token
echo "HUGGINGFACEHUB_API_TOKEN=your_token_here" > .env

# Start the backend server
python main.py
```

The backend will be available at `http://localhost:8000`

### 3. Frontend Setup

```bash
cd rag-app/frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

### 4. Get Your Hugging Face API Token

1. Visit [Hugging Face Settings](https://huggingface.co/settings/tokens)
2. Create a new token with "Read" permissions
3. Replace `your_token_here` in the `.env` file with your actual token

## 📖 Usage

### 1. Upload Documents
- Open the web application in your browser
- Drag and drop a PDF file or click to select one
- Wait for the document to be processed and indexed

### 2. Chat with Your Documents
- Once uploaded, start asking questions about the document
- The AI will provide accurate answers based on the content
- Sources are displayed for each response for transparency

### 3. Manage Documents
- Use the "Clear Chat" button to remove all documents and start fresh
- Upload multiple documents for comprehensive knowledge base

## 🧪 Testing

### Running Tests

#### All Tests (Windows)
```bash
run-tests.bat
```

#### All Tests (Linux/Mac)
```bash
chmod +x run-tests.sh
./run-tests.sh
```

#### Backend Tests
```bash
cd rag-app/backend
pytest tests/ -v
```

#### Frontend Tests
```bash
cd rag-app/frontend
npm run test
```

### Test Coverage
- **Backend**: 80%+ coverage with comprehensive API and integration tests
- **Frontend**: 90%+ component coverage with user interaction tests
- **Performance**: Load testing and response time validation

## 📁 Project Structure

```
Codex.AI/
├── rag-app/
│   ├── backend/
│   │   ├── services/           # Service layer architecture
│   │   │   ├── embeddings_service.py
│   │   │   ├── llm_service.py
│   │   │   └── vectorstore_service.py
│   │   ├── tests/              # Comprehensive test suite
│   │   │   ├── test_api_endpoints.py
│   │   │   ├── test_integration.py
│   │   │   ├── test_performance.py
│   │   │   └── conftest.py
│   │   ├── db/                 # ChromaDB persistent storage
│   │   ├── main.py             # FastAPI application
│   │   ├── models.py           # Pydantic models
│   │   ├── config.py           # Configuration management
│   │   └── requirements.txt    # Python dependencies
│   │
│   └── frontend/
│       ├── src/
│       │   ├── components/     # React components
│       │   │   ├── ChatWindow.jsx
│       │   │   ├── FileUpload.jsx
│       │   │   ├── ErrorBoundary.jsx
│       │   │   └── ui/         # Reusable UI components
│       │   ├── services/       # API service layer
│       │   ├── hooks/          # Custom React hooks
│       │   ├── contexts/       # React contexts
│       │   └── test/           # Frontend test suite
│       ├── public/             # Static assets
│       └── package.json        # Node.js dependencies
│
├── docs/                       # Documentation
├── scripts/                    # Utility scripts
└── README.md                   # This file
```

## 🔧 API Endpoints

### Core Endpoints
- `GET /` - Health check
- `GET /health` - Detailed health status
- `POST /upload` - Upload and process PDF documents
- `POST /chat` - Send chat messages and get AI responses
- `GET /documents` - List uploaded documents
- `DELETE /documents` - Clear all documents

### API Documentation
When the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

## 🛠️ Development

### Backend Development
- Uses FastAPI with automatic API documentation
- Service-based architecture for maintainability
- Comprehensive error handling and logging
- Async/await patterns for performance

### Frontend Development
- Modern React with hooks and functional components
- Vite for fast development with HMR
- Tailwind CSS for styling
- Custom hooks for state management

### Code Quality
- ESLint and Prettier for code formatting
- TypeScript-like prop validation
- Comprehensive error boundaries
- Performance monitoring and optimization

## 🚨 Troubleshooting

### Common Issues

#### 1. "LLM not available" Error
- Ensure your Hugging Face API token is valid
- Check that the token has "Read" permissions
- Verify the token is correctly set in the `.env` file

#### 2. Upload Failures
- Ensure the file is a valid PDF
- Check file size (maximum 50MB)
- Verify the backend server is running

#### 3. CORS Errors
- Make sure the frontend is running on port 5173
- Verify the backend is running on port 8000
- Check CORS configuration in the backend

#### 4. Performance Issues
- Large PDFs may take longer to process initially
- First run may be slower as models are downloaded
- Consider using GPU-enabled models for better performance

### Debug Mode
Enable debug logging by setting the log level in the backend:
```python
logging.basicConfig(level=logging.DEBUG)
```

## 📊 Performance

### Benchmarks
- **Document Processing**: ~2-5 seconds per page
- **Chat Response**: ~1-3 seconds per query
- **Memory Usage**: ~500MB-1GB depending on document size
- **Concurrent Users**: Supports 10+ simultaneous users

### Optimization Tips
- Use smaller chunk sizes for faster processing
- Enable GPU acceleration for embeddings
- Implement document caching for frequently accessed files
- Use connection pooling for database operations

## 🔒 Security

### Privacy Features
- All processing happens locally
- No data sent to external services (except Hugging Face for models)
- Documents stored in local ChromaDB
- API tokens stored securely in environment variables

### Best Practices
- Use HTTPS in production
- Implement rate limiting
- Validate all file uploads
- Sanitize user inputs
- Regular security updates

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

### Code Style
- Follow PEP 8 for Python code
- Use ESLint configuration for JavaScript/React
- Write comprehensive tests
- Document new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [LangChain](https://langchain.com) for the RAG framework
- [Hugging Face](https://huggingface.co) for the AI models
- [ChromaDB](https://www.trychroma.com) for vector storage
- [FastAPI](https://fastapi.tiangolo.com) for the backend framework
- [React](https://reactjs.org) for the frontend framework

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/Bahadurahmedkhan/Codex.AI/issues)
- **Discussions**: [GitHub Discussions](https://github.com/Bahadurahmedkhan/Codex.AI/discussions)
- **Documentation**: [Wiki](https://github.com/Bahadurahmedkhan/Codex.AI/wiki)

## 🗺️ Roadmap

### Upcoming Features
- [ ] Support for additional document formats (DOCX, TXT, MD)
- [ ] Multi-language support
- [ ] Advanced search capabilities
- [ ] Document versioning
- [ ] User authentication and document sharing
- [ ] API rate limiting and usage analytics
- [ ] Docker containerization
- [ ] Cloud deployment guides

### Performance Improvements
- [ ] GPU acceleration for embeddings
- [ ] Document caching system
- [ ] Lazy loading for large documents
- [ ] Background processing for uploads

---

**Made with ❤️ by the Codex.AI Team**

For more information, visit our [documentation](docs/) or [contact us](mailto:support@codex-ai.com).
