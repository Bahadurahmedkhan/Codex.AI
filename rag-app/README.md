# Cortex - A Personal RAG Document Assistant

Cortex is a web-based application that allows users to upload their own documents (specifically PDFs) and interact with them through a chat interface. The application leverages a Retrieval-Augmented Generation (RAG) pipeline to provide answers sourced directly from the uploaded content.

## Features

- 📄 **PDF Document Upload**: Upload and process PDF documents
- 🤖 **AI-Powered Chat**: Chat with your documents using a local LLM
- 🔍 **RAG Pipeline**: Retrieval-Augmented Generation for accurate, source-based responses
- 💾 **Local Storage**: ChromaDB for persistent, local vector storage
- 🎨 **Modern UI**: Beautiful, responsive React frontend
- 🔒 **Privacy-Focused**: Everything runs locally on your machine

## Technology Stack

- **Backend**: Python with FastAPI
- **AI Framework**: LangChain
- **Frontend**: React.js (bootstrapped with Vite)
- **Vector Database**: ChromaDB (for local, persistent storage)
- **Embeddings Model**: Hugging Face all-MiniLM-L6-v2
- **LLM**: Local model served via Ollama (e.g., Llama 3)

## Prerequisites

Before running the application, make sure you have:

1. **Python 3.8+** installed
2. **Node.js 16+** and npm installed
3. **Ollama** installed and running with the `llama3` model

### Installing Ollama and Llama 3

1. Download and install Ollama from [https://ollama.ai](https://ollama.ai)
2. Run the following command to pull the Llama 3 model:
   ```bash
   ollama pull llama3
   ```
3. Start the Ollama service:
   ```bash
   ollama serve
   ```

## Quick Start

### 1. Backend Setup

```bash
cd rag-app/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the backend server
python main.py
```

The backend will be available at `http://localhost:8000`

### 2. Frontend Setup

```bash
cd rag-app/frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

1. **Upload a Document**: 
   - Open the web application in your browser
   - Drag and drop a PDF file or click to select one
   - Wait for the document to be processed

2. **Chat with Your Document**:
   - Once uploaded, you can start asking questions about the document
   - The AI will provide answers based on the content of your PDF
   - Sources are displayed for each response

3. **Clear Chat**: 
   - Use the "Clear Chat" button to remove all documents and start fresh

## API Endpoints

- `GET /` - Health check
- `GET /health` - Detailed health status
- `POST /upload` - Upload a PDF document
- `POST /chat` - Send a chat message
- `GET /documents` - List uploaded documents
- `DELETE /documents` - Clear all documents

## Project Structure

```
rag-app/
├── backend/
│   ├── venv/                   # Python virtual environment
│   ├── db/                     # Directory for ChromaDB persistent storage
│   ├── main.py                 # The main FastAPI application file
│   └── requirements.txt        # Python dependencies
│
└── frontend/
    ├── node_modules/           # Node.js dependencies
    ├── public/
    │   └── vite.svg           # Vite logo
    ├── src/
    │   ├── App.jsx            # Main React component
    │   ├── main.jsx           # React entry point
    │   └── index.css          # Global styles
    ├── index.html             # HTML template
    ├── package.json           # Node.js dependencies
    └── vite.config.js         # Vite configuration
```

## Troubleshooting

### Common Issues

1. **"LLM not available" error**:
   - Make sure Ollama is running (`ollama serve`)
   - Verify that the `llama3` model is installed (`ollama list`)

2. **Upload fails**:
   - Ensure the file is a valid PDF
   - Check that the backend server is running

3. **CORS errors**:
   - Make sure the frontend is running on port 5173
   - Verify the backend is running on port 8000

### Performance Tips

- For better performance, consider using a GPU-enabled version of the embeddings model
- Large PDFs may take longer to process initially
- The first run may be slower as models are downloaded

## Development

### Backend Development

The backend uses FastAPI with automatic API documentation available at `http://localhost:8000/docs` when running.

### Frontend Development

The frontend uses Vite for fast development with hot module replacement.

## License

This project is open source and available under the MIT License.
