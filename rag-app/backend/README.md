# Cortex Backend

This is the FastAPI backend for the Cortex RAG Document Assistant.

## Setup

1. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

2. Activate the virtual environment:
   ```bash
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the server:
   ```bash
   python main.py
   ```

## API Documentation

Once the server is running, visit `http://localhost:8000/docs` for interactive API documentation.

## Dependencies

- **FastAPI**: Web framework
- **LangChain**: AI framework for RAG pipeline
- **ChromaDB**: Vector database for document storage
- **Hugging Face Transformers**: For embeddings
- **PyPDF2**: PDF processing
- **Uvicorn**: ASGI server

## Environment Variables

No environment variables are required for basic functionality. The application uses:
- Local ChromaDB storage in the `./db` directory
- Hugging Face models (downloaded automatically)
- Ollama for LLM (must be running separately)
