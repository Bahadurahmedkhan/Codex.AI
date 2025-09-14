#!/usr/bin/env python3
"""
Test script to debug chat functionality
"""
import os
import tempfile
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_llm_directly():
    """Test LLM directly"""
    print("=== Testing LLM Directly ===")
    
    # Try different models
    models_to_try = [
        "microsoft/DialoGPT-medium",
        "gpt2",
        "distilgpt2",
        "facebook/blenderbot-400M-distill"
    ]
    
    for model in models_to_try:
        try:
            from langchain_huggingface import HuggingFaceEndpoint
            
            print(f"Trying model: {model}")
            llm = HuggingFaceEndpoint(
                repo_id=model,
                temperature=0.7,
                max_new_tokens=100,
                huggingfacehub_api_token=os.getenv("HUGGINGFACEHUB_API_TOKEN")
            )
            
            # Test a simple query
            response = llm.invoke("Hello")
            print(f"✅ LLM Response with {model}: {response}")
            return True, model
        except Exception as e:
            print(f"❌ Model {model} failed: {e}")
            continue
    
    return False, None

def test_embeddings():
    """Test embeddings"""
    print("\n=== Testing Embeddings ===")
    try:
        from langchain_huggingface import HuggingFaceEmbeddings
        
        embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2",
            model_kwargs={'device': 'cpu'}
        )
        
        # Test embedding
        test_text = "This is a test document"
        embedding = embeddings.embed_query(test_text)
        print(f"✅ Embedding created, dimension: {len(embedding)}")
        return True
    except Exception as e:
        print(f"❌ Embeddings Error: {e}")
        return False

def test_simple_qa():
    """Test simple QA without vectorstore"""
    print("\n=== Testing Simple QA ===")
    try:
        from langchain_huggingface import HuggingFaceEndpoint
        
        llm = HuggingFaceEndpoint(
            repo_id="mistralai/Mixtral-8x7B-Instruct-v0.1",
            temperature=0.5,
            max_new_tokens=512,
            huggingfacehub_api_token=os.getenv("HUGGINGFACEHUB_API_TOKEN")
        )
        
        # Test a simple question
        response = llm.invoke("What is the capital of France?")
        print(f"✅ Simple QA Response: {response}")
        return True
    except Exception as e:
        print(f"❌ Simple QA Error: {e}")
        return False

def main():
    """Run all tests"""
    print("Chat Functionality Debug Test")
    print("=" * 50)
    
    llm_ok, working_model = test_llm_directly()
    embeddings_ok = test_embeddings()
    simple_qa_ok = test_simple_qa()
    
    print("\n=== Summary ===")
    print(f"LLM Direct: {'✅' if llm_ok else '❌'}")
    if llm_ok:
        print(f"Working Model: {working_model}")
    print(f"Embeddings: {'✅' if embeddings_ok else '❌'}")
    print(f"Simple QA: {'✅' if simple_qa_ok else '❌'}")
    
    if all([llm_ok, embeddings_ok, simple_qa_ok]):
        print("\n🎉 All components working! The issue might be in the vectorstore or chain setup.")
    else:
        print("\n⚠️  Some components are failing. Check the errors above.")

if __name__ == "__main__":
    main()
