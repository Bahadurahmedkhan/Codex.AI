# RAG Application Setup Guide

## Issues Found and Fixed

### 1. ✅ Fixed: .env File Encoding Issue
**Problem**: The `.env` file was encoded in UTF-16, causing Python's `dotenv` library to fail.
**Solution**: Recreated the `.env` file with proper UTF-8 encoding.

### 2. ✅ Fixed: Missing PyPDF2 Dependency
**Problem**: `requirements.txt` specified `pypdf2>=3.0.1` but it wasn't installed.
**Solution**: Removed the dependency since `PyPDFLoader` from LangChain works without it.

### 3. ✅ Fixed: Poor Error Handling
**Problem**: Frontend didn't show specific error messages to users.
**Solution**: Enhanced error handling to display detailed error messages.

### 4. ⚠️  **CRITICAL**: Invalid Hugging Face API Token
**Problem**: The `.env` file contains a placeholder token `your_token_here`.
**Solution Required**: You need to get a real Hugging Face API token.

## Setup Instructions

### Step 1: Get Hugging Face API Token
1. Go to [Hugging Face Settings](https://huggingface.co/settings/tokens)
2. Create a new token with "Read" permissions
3. Copy the token

### Step 2: Update .env File
1. Open `rag-app/backend/.env`
2. Replace `your_token_here` with your actual token:
   ```
   HUGGINGFACEHUB_API_TOKEN=hf_your_actual_token_here
   ```

### Step 3: Test the Backend
Run the test script to verify everything works:
```bash
cd rag-app/backend
python test_startup.py
```

### Step 4: Start the Application
1. Start the backend:
   ```bash
   cd rag-app/backend
   python main.py
   ```

2. Start the frontend (in a new terminal):
   ```bash
   cd rag-app/frontend
   npm run dev
   ```

## Error Messages You'll See

### Before Fix (with placeholder token):
- "LLM not available. Please ensure your Hugging Face API token is valid"
- "Error processing document: [various LLM-related errors]"

### After Fix (with real token):
- File upload should work successfully
- You'll see "I've finished processing [filename]. Ask me anything!"

## Troubleshooting

### If you still get errors:

1. **Check your token**: Make sure it starts with `hf_` and is valid
2. **Check backend logs**: Look for specific error messages in the console
3. **Check network**: Ensure backend is running on http://localhost:8000
4. **Check file format**: Only PDF files are supported

### Common Error Messages:
- **"Cannot connect to server"**: Backend is not running
- **"Only PDF files are supported"**: You're trying to upload a non-PDF file
- **"Server error: [details]"**: Check the backend console for more details
- **"Request timed out"**: File might be too large or server is slow

## File Upload Flow

1. User selects a PDF file
2. Frontend sends file to backend via POST `/upload`
3. Backend processes the PDF using LangChain
4. Backend creates embeddings and stores in ChromaDB
5. Backend initializes the QA chain with Hugging Face LLM
6. Frontend shows success message and enables chat

## Dependencies

All required dependencies are listed in `requirements.txt` and should be installed automatically when you set up the virtual environment.
