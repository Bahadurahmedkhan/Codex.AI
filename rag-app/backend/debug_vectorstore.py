#!/usr/bin/env python3
"""
Debug script to check vectorstore and document retrieval
"""
import os
from dotenv import load_dotenv
from main import initialize_embeddings, initialize_llm
from langchain_community.vectorstores import Chroma
from langchain.chains import RetrievalQA

# Load environment variables
load_dotenv()

def debug_vectorstore():
    """Debug the vectorstore and document retrieval"""
    print("🔍 Debugging Vectorstore...")
    print("=" * 50)
    
    # Initialize embeddings
    print("1. Initializing embeddings...")
    initialize_embeddings()
    from main import embeddings
    
    # Load vectorstore
    print("2. Loading vectorstore...")
    try:
        vectorstore = Chroma(
            persist_directory="./db",
            embedding_function=embeddings
        )
        print("✅ Vectorstore loaded successfully")
    except Exception as e:
        print(f"❌ Error loading vectorstore: {e}")
        return False
    
    # Check document count
    print("3. Checking document count...")
    try:
        # Get all documents
        all_docs = vectorstore.similarity_search("", k=1000)
        print(f"✅ Total documents in vectorstore: {len(all_docs)}")
        
        if len(all_docs) == 0:
            print("❌ No documents found in vectorstore")
            return False
            
        # Show first document
        print(f"📄 First document preview: {all_docs[0].page_content[:200]}...")
        
    except Exception as e:
        print(f"❌ Error checking documents: {e}")
        return False
    
    # Test similarity search
    print("4. Testing similarity search...")
    try:
        test_queries = [
            "What is this document about?",
            "What are the main topics?",
            "Summarize the content",
            "What information is available?"
        ]
        
        for query in test_queries:
            print(f"   Query: '{query}'")
            docs = vectorstore.similarity_search(query, k=4)
            print(f"   Found {len(docs)} relevant documents")
            
            if len(docs) > 0:
                print(f"   First result: {docs[0].page_content[:100]}...")
            print()
            
    except Exception as e:
        print(f"❌ Error in similarity search: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    # Test retriever
    print("5. Testing retriever...")
    try:
        retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
        retrieved_docs = retriever.get_relevant_documents("test query")
        print(f"✅ Retriever working, got {len(retrieved_docs)} documents")
        
    except Exception as e:
        print(f"❌ Error with retriever: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    print("✅ All vectorstore tests passed!")
    return True

if __name__ == "__main__":
    debug_vectorstore()
