#!/usr/bin/env python3
"""
Script to clear and recreate the vectorstore with new chunk size
"""
import os
import shutil
from main import initialize_embeddings
from langchain_community.vectorstores import Chroma

def recreate_vectorstore():
    """Clear and recreate the vectorstore with new chunk size"""
    print("🔄 Recreating Vectorstore...")
    print("=" * 50)
    
    # Clear existing vectorstore
    print("1. Clearing existing vectorstore...")
    try:
        if os.path.exists("./db"):
            shutil.rmtree("./db")
        os.makedirs("./db", exist_ok=True)
        print("✅ Existing vectorstore cleared")
    except Exception as e:
        print(f"❌ Error clearing vectorstore: {e}")
        return False
    
    print("\n📋 Next steps:")
    print("1. Restart your backend server")
    print("2. Upload your PDF document again")
    print("3. The new vectorstore will be created with smaller chunks")
    print("4. This should fix the 'index out of range' error")
    
    return True

if __name__ == "__main__":
    recreate_vectorstore()
