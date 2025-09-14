#!/usr/bin/env python3
"""
Simple test script to verify the RAG backend is working
"""
import requests
import time
import subprocess
import sys
import os

def test_backend():
    """Test the backend server"""
    print("Testing RAG Backend Server...")
    
    # Test health endpoint
    try:
        response = requests.get('http://localhost:8000/health', timeout=5)
        if response.status_code == 200:
            print("✅ Backend health check passed")
            print(f"Response: {response.json()}")
        else:
            print(f"❌ Backend health check failed with status {response.status_code}")
    except requests.exceptions.ConnectionError:
        print("❌ Backend server is not running or not accessible")
        return False
    except Exception as e:
        print(f"❌ Error testing backend: {e}")
        return False
    
    # Test root endpoint
    try:
        response = requests.get('http://localhost:8000/', timeout=5)
        if response.status_code == 200:
            print("✅ Backend root endpoint working")
            print(f"Response: {response.json()}")
        else:
            print(f"❌ Backend root endpoint failed with status {response.status_code}")
    except Exception as e:
        print(f"❌ Error testing root endpoint: {e}")
        return False
    
    return True

if __name__ == "__main__":
    test_backend()
