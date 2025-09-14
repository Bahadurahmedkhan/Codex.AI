#!/usr/bin/env python3
"""
Test script to verify the QA chain works with the new LLM configuration
"""
import os
from dotenv import load_dotenv
from main import initialize_llm, initialize_embeddings
from langchain_community.vectorstores import Chroma
from langchain.chains import RetrievalQA

# Load environment variables
load_dotenv()

def test_qa_chain():
    """Test the QA chain with existing vectorstore"""
    print("Testing QA Chain...")
    
    # Initialize embeddings
    print("Initializing embeddings...")
    initialize_embeddings()
    from main import embeddings
    
    # Load existing vectorstore
    print("Loading existing vectorstore...")
    try:
        vectorstore = Chroma(
            persist_directory="./db",
            embedding_function=embeddings
        )
        print("✅ Vectorstore loaded successfully")
        
        # Check if vectorstore has documents
        docs = vectorstore.similarity_search("test", k=1)
        print(f"✅ Found {len(docs)} documents in vectorstore")
        
        if len(docs) == 0:
            print("❌ No documents found in vectorstore")
            return False
            
    except Exception as e:
        print(f"❌ Error loading vectorstore: {e}")
        return False
    
    # Initialize LLM
    print("Initializing LLM...")
    llm = initialize_llm()
    if llm is None:
        print("❌ Failed to initialize LLM")
        return False
    print("✅ LLM initialized successfully")
    
    # Create QA chain
    print("Creating QA chain...")
    try:
        qa_chain = RetrievalQA.from_chain_type(
            llm=llm,
            chain_type="stuff",
            retriever=vectorstore.as_retriever(search_kwargs={"k": 4}),
            return_source_documents=True
        )
        print("✅ QA chain created successfully")
    except Exception as e:
        print(f"❌ Error creating QA chain: {e}")
        return False
    
    # Test the QA chain
    print("Testing QA chain with a simple question...")
    try:
        result = qa_chain({"query": "What is this document about?"})
        print("✅ QA chain test successful!")
        print(f"Response: {result['result']}")
        print(f"Source documents: {len(result.get('source_documents', []))}")
        return True
    except Exception as e:
        print(f"❌ Error testing QA chain: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    test_qa_chain()
