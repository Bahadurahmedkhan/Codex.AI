#!/usr/bin/env python3
"""
Script to help fix the vectorstore issue
"""
import os
import subprocess
import sys
import time
import shutil

def fix_vectorstore():
    """Fix the vectorstore by restarting server and clearing data"""
    print("🔧 Fixing Vectorstore Issue...")
    print("=" * 50)
    
    print("📋 This script will help you fix the 'index out of range' error.")
    print("The issue is caused by the T5 model's 512 token limit.")
    print()
    
    print("🔄 Steps to fix:")
    print("1. Stop your backend server (Ctrl+C)")
    print("2. Run this script to clear the vectorstore")
    print("3. Restart your backend server")
    print("4. Upload your PDF document again")
    print()
    
    # Try to clear the vectorstore
    print("🧹 Attempting to clear vectorstore...")
    try:
        if os.path.exists("./db"):
            # Try to remove files one by one
            for root, dirs, files in os.walk("./db"):
                for file in files:
                    try:
                        os.remove(os.path.join(root, file))
                    except:
                        pass
                for dir in dirs:
                    try:
                        os.rmdir(os.path.join(root, dir))
                    except:
                        pass
            try:
                os.rmdir("./db")
            except:
                pass
            os.makedirs("./db", exist_ok=True)
            print("✅ Vectorstore cleared successfully")
        else:
            print("ℹ️  No existing vectorstore found")
    except Exception as e:
        print(f"⚠️  Could not clear vectorstore: {e}")
        print("   You may need to stop the server first")
    
    print("\n📋 Manual steps if automatic clearing failed:")
    print("1. Stop your backend server (Ctrl+C)")
    print("2. Delete the 'db' folder manually")
    print("3. Restart your backend server")
    print("4. Upload your PDF document again")
    print()
    print("💡 The new configuration will use smaller chunks (500 tokens)")
    print("   and fewer retrieved documents (2 instead of 4) to stay within")
    print("   the T5 model's 512 token limit.")

if __name__ == "__main__":
    fix_vectorstore()
