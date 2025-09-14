from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import tempfile
import shutil
from typing import List, Optional
import uuid
from datetime import datetime
from dotenv import load_dotenv

# LangChain imports
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_huggingface import HuggingFaceEndpoint
from langchain.chains import RetrievalQA
from langchain_community.document_loaders import PyPDFLoader

# Load environment variables from .env file
load_dotenv()

# Check for Hugging Face API Token
if os.getenv("HUGGINGFACEHUB_API_TOKEN") is None:
    print("Error: HUGGINGFACEHUB_API_TOKEN environment variable not set.")
    print("Please create a .env file in the backend directory with your Hugging Face API token.")
    exit()

# Initialize FastAPI app
app = FastAPI(title="Cortex RAG API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://0.0.0.0:5173", "http://localhost:5175", "http://127.0.0.1:5175", "http://0.0.0.0:5175"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for document storage
vectorstore = None
qa_chain = None
embeddings = None

# Initialize embeddings model
def initialize_embeddings():
    global embeddings
    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={'device': 'cpu'}
    )

# Initialize LLM
def initialize_llm():
    try:
        # Try using HuggingFacePipeline with a local model first (most reliable)
        from langchain_huggingface import HuggingFacePipeline
        from transformers import pipeline, AutoTokenizer, AutoModelForCausalLM
        
        print("Initializing local LLM model...")
        # Use a model better suited for question answering
        model_name = "distilgpt2"
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForCausalLM.from_pretrained(model_name)
        
        # Add padding token if it doesn't exist
        if tokenizer.pad_token is None:
            tokenizer.pad_token = tokenizer.eos_token
        
        # Create a text generation pipeline with better parameters for Q&A
        pipe = pipeline(
            "text-generation",
            model=model,
            tokenizer=tokenizer,
            max_new_tokens=80,
            temperature=0.1,
            return_full_text=False,
            pad_token_id=tokenizer.eos_token_id,
            do_sample=True,
            top_p=0.9,
            top_k=10,
            repetition_penalty=2.0,
            no_repeat_ngram_size=2
        )
        
        llm = HuggingFacePipeline(pipeline=pipe)
        print("Local LLM initialized successfully!")
        return llm
        
    except Exception as e:
        print(f"Warning: Could not initialize local LLM: {e}")
        try:
            # Fallback to HuggingFaceEndpoint
            from langchain_huggingface import HuggingFaceEndpoint
            
            print("Trying HuggingFace Endpoint...")
            llm = HuggingFaceEndpoint(
                repo_id="gpt2",
                temperature=0.7,
                max_new_tokens=256,
                huggingfacehub_api_token=os.getenv("HUGGINGFACEHUB_API_TOKEN")
            )
            
            print("HuggingFace Endpoint LLM initialized successfully!")
            return llm
            
        except Exception as e2:
            print(f"Warning: Could not initialize HuggingFace Endpoint LLM: {e2}")
            try:
                # Last resort: try a different endpoint model
                from langchain_huggingface import HuggingFaceEndpoint
                
                print("Trying alternative endpoint model...")
                llm = HuggingFaceEndpoint(
                    repo_id="distilgpt2",
                    temperature=0.7,
                    max_new_tokens=256,
                    huggingfacehub_api_token=os.getenv("HUGGINGFACEHUB_API_TOKEN")
                )
                
                print("Alternative endpoint LLM initialized successfully!")
                return llm
                
            except Exception as e3:
                print(f"Warning: Could not initialize any LLM: {e3}")
                return None

# Pydantic models
class ChatMessage(BaseModel):
    message: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    session_id: str
    sources: List[str] = []

class DocumentInfo(BaseModel):
    filename: str
    upload_time: str
    status: str

# Initialize on startup
@app.on_event("startup")
async def startup_event():
    try:
        # Ensure db directory exists
        os.makedirs("./db", exist_ok=True)
        initialize_embeddings()
        print("Cortex RAG API started successfully!")
    except Exception as e:
        print(f"Error during startup: {e}")
        raise

@app.get("/")
async def root():
    return {"message": "Cortex RAG API is running!"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "vectorstore_ready": vectorstore is not None}

@app.post("/upload", response_model=DocumentInfo)
async def upload_document(file: UploadFile = File(...)):
    """Upload and process a PDF document"""
    if not file.filename or not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    if embeddings is None:
        raise HTTPException(status_code=500, detail="Embeddings not initialized. Please restart the server.")
    
    try:
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
            shutil.copyfileobj(file.file, tmp_file)
            tmp_path = tmp_file.name
        
        # Load PDF
        loader = PyPDFLoader(tmp_path)
        documents = loader.load()
        
        # Split documents with smaller chunks for T5 model
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=100
        )
        texts = text_splitter.split_documents(documents)
        
        # Create or update vectorstore
        global vectorstore, qa_chain
        if vectorstore is None:
            vectorstore = Chroma.from_documents(
                documents=texts,
                embedding=embeddings,
                persist_directory="./db"
            )
        else:
            vectorstore.add_documents(texts)
        
        # Initialize QA chain
        llm = initialize_llm()
        if llm:
            from langchain.prompts import PromptTemplate
            
            # Create a custom prompt template to get better responses
            prompt_template = """Based on the context below, answer the question concisely.

Context: {context}

Question: {question}

Answer:"""
            
            PROMPT = PromptTemplate(
                template=prompt_template, input_variables=["context", "question"]
            )
            
            qa_chain = RetrievalQA.from_chain_type(
                llm=llm,
                chain_type="stuff",
                retriever=vectorstore.as_retriever(search_kwargs={"k": 2}),
                return_source_documents=True,
                chain_type_kwargs={"prompt": PROMPT}
            )
        
        # Clean up temporary file
        os.unlink(tmp_path)
        
        return DocumentInfo(
            filename=file.filename,
            upload_time=datetime.now().isoformat(),
            status="processed"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")

@app.post("/chat", response_model=ChatResponse)
async def chat(chat_message: ChatMessage):
    """Process a chat message and return AI response"""
    if vectorstore is None:
        raise HTTPException(status_code=400, detail="No documents uploaded yet. Please upload a PDF first.")
    
    if qa_chain is None:
        raise HTTPException(status_code=500, detail="LLM not available. Please ensure your Hugging Face API token is valid and the model is accessible.")
    
    try:
        # Generate response
        print(f"Processing query: {chat_message.message}")
        result = qa_chain({"query": chat_message.message})
        print(f"QA chain result keys: {result.keys()}")
        
        # Extract sources
        sources = []
        if "source_documents" in result:
            print(f"Found {len(result['source_documents'])} source documents")
            for i, doc in enumerate(result["source_documents"]):
                try:
                    if hasattr(doc, 'metadata') and 'source' in doc.metadata:
                        sources.append(doc.metadata['source'])
                        print(f"Source {i}: {doc.metadata['source']}")
                except Exception as e:
                    print(f"Error processing source document {i}: {e}")
        
        session_id = chat_message.session_id or str(uuid.uuid4())
        
        return ChatResponse(
            response=result["result"],
            session_id=session_id,
            sources=list(set(sources))
        )
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Chat error: {str(e)}")  # Log the full error for debugging
        print(f"Full traceback: {error_details}")  # Log full traceback
        
        # Provide more specific error messages
        error_str = str(e).lower()
        if "not supported for task" in error_str:
            raise HTTPException(status_code=500, detail="LLM model configuration error. Please check the model compatibility.")
        elif "api token" in error_str or "authentication" in error_str or "unauthorized" in error_str:
            raise HTTPException(status_code=500, detail="Authentication error. Please check your Hugging Face API token.")
        elif "stopiteration" in error_str or "provider" in error_str:
            raise HTTPException(status_code=500, detail="LLM provider error. The model may not be available or compatible.")
        elif "timeout" in error_str:
            raise HTTPException(status_code=500, detail="Request timeout. The model is taking too long to respond.")
        elif "index out of range" in error_str or "sequence length" in error_str:
            raise HTTPException(status_code=500, detail="Context too long for the model. Please try a more specific question.")
        else:
            # Show the actual error for debugging
            raise HTTPException(status_code=500, detail=f"Error processing chat: {str(e)}")

@app.get("/documents")
async def list_documents():
    """List uploaded documents"""
    if vectorstore is None:
        return {"documents": []}
    
    # This is a simplified version - in production you'd want to track document metadata
    return {"documents": ["PDF documents are loaded in the vectorstore"]}

@app.delete("/documents")
async def clear_documents():
    """Clear all uploaded documents"""
    global vectorstore, qa_chain
    vectorstore = None
    qa_chain = None
    
    # Clear ChromaDB data
    try:
        if os.path.exists("./db"):
            shutil.rmtree("./db")
        os.makedirs("./db", exist_ok=True)
        return {"message": "All documents cleared successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing documents: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
