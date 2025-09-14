#!/usr/bin/env python3
"""
Test script to verify error handling in the RAG application.
This script tests various error scenarios to ensure proper error handling.
"""

import requests
import json
import os
import tempfile
from pathlib import Path

# Configuration
BASE_URL = "http://localhost:8000"
TEST_PDF_PATH = None

def create_test_pdf():
    """Create a simple test PDF file"""
    try:
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import letter
        
        # Create temporary PDF
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        temp_path = temp_file.name
        temp_file.close()
        
        # Create PDF content
        c = canvas.Canvas(temp_path, pagesize=letter)
        c.drawString(100, 750, "Test Document for RAG Application")
        c.drawString(100, 700, "This is a test document to verify error handling.")
        c.drawString(100, 650, "It contains some sample text for testing purposes.")
        c.save()
        
        return temp_path
    except ImportError:
        print("Warning: reportlab not available, using dummy file")
        # Create a dummy file that will fail PDF processing
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        temp_file.write(b"This is not a valid PDF file")
        temp_file.close()
        return temp_file.name

def test_health_endpoint():
    """Test the health check endpoint"""
    print("Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        print(f"Health check status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Health response: {json.dumps(data, indent=2)}")
            return True
        else:
            print(f"Health check failed: {response.text}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"Health check error: {e}")
        return False

def test_invalid_file_upload():
    """Test uploading invalid files"""
    print("\nTesting invalid file uploads...")
    
    # Test 1: No file
    try:
        response = requests.post(f"{BASE_URL}/upload", timeout=10)
        print(f"No file upload status: {response.status_code}")
        if response.status_code == 422:  # Validation error
            print("✓ Correctly rejected no file upload")
        else:
            print(f"✗ Unexpected response: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"Error testing no file upload: {e}")
    
    # Test 2: Non-PDF file
    try:
        files = {'file': ('test.txt', 'This is not a PDF', 'text/plain')}
        response = requests.post(f"{BASE_URL}/upload", files=files, timeout=10)
        print(f"Non-PDF upload status: {response.status_code}")
        if response.status_code == 400:
            print("✓ Correctly rejected non-PDF file")
        else:
            print(f"✗ Unexpected response: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"Error testing non-PDF upload: {e}")
    
    # Test 3: Empty file
    try:
        files = {'file': ('empty.pdf', b'', 'application/pdf')}
        response = requests.post(f"{BASE_URL}/upload", files=files, timeout=10)
        print(f"Empty file upload status: {response.status_code}")
        if response.status_code == 400:
            print("✓ Correctly rejected empty file")
        else:
            print(f"✗ Unexpected response: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"Error testing empty file upload: {e}")

def test_chat_without_documents():
    """Test chat functionality without uploaded documents"""
    print("\nTesting chat without documents...")
    
    try:
        data = {"message": "Hello, how are you?"}
        response = requests.post(f"{BASE_URL}/chat", json=data, timeout=10)
        print(f"Chat without documents status: {response.status_code}")
        if response.status_code == 400:
            print("✓ Correctly rejected chat without documents")
        else:
            print(f"✗ Unexpected response: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"Error testing chat without documents: {e}")

def test_invalid_chat_messages():
    """Test chat with invalid messages"""
    print("\nTesting invalid chat messages...")
    
    # Test empty message
    try:
        data = {"message": ""}
        response = requests.post(f"{BASE_URL}/chat", json=data, timeout=10)
        print(f"Empty message status: {response.status_code}")
        if response.status_code == 400:
            print("✓ Correctly rejected empty message")
        else:
            print(f"✗ Unexpected response: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"Error testing empty message: {e}")
    
    # Test very long message
    try:
        long_message = "A" * 2000  # Exceeds 1000 character limit
        data = {"message": long_message}
        response = requests.post(f"{BASE_URL}/chat", json=data, timeout=10)
        print(f"Long message status: {response.status_code}")
        if response.status_code == 400:
            print("✓ Correctly rejected long message")
        else:
            print(f"✗ Unexpected response: {response.text}")
    except requests.exceptions.RequestException as e:
        print(f"Error testing long message: {e}")

def test_valid_upload_and_chat():
    """Test valid upload and chat flow"""
    print("\nTesting valid upload and chat flow...")
    
    # Create test PDF
    test_pdf = create_test_pdf()
    
    try:
        # Upload valid PDF
        with open(test_pdf, 'rb') as f:
            files = {'file': ('test.pdf', f, 'application/pdf')}
            response = requests.post(f"{BASE_URL}/upload", files=files, timeout=30)
            print(f"Valid PDF upload status: {response.status_code}")
            
            if response.status_code == 200:
                print("✓ Successfully uploaded valid PDF")
                
                # Test chat
                data = {"message": "What is this document about?"}
                response = requests.post(f"{BASE_URL}/chat", json=data, timeout=30)
                print(f"Chat with valid document status: {response.status_code}")
                
                if response.status_code == 200:
                    chat_data = response.json()
                    print("✓ Successfully got chat response")
                    print(f"Response: {chat_data.get('response', 'No response')[:100]}...")
                else:
                    print(f"✗ Chat failed: {response.text}")
            else:
                print(f"✗ Upload failed: {response.text}")
    
    except requests.exceptions.RequestException as e:
        print(f"Error in valid flow test: {e}")
    
    finally:
        # Clean up test file
        if os.path.exists(test_pdf):
            os.unlink(test_pdf)

def test_error_response_format():
    """Test that error responses have the correct format"""
    print("\nTesting error response format...")
    
    try:
        # Test with invalid endpoint
        response = requests.get(f"{BASE_URL}/nonexistent", timeout=5)
        print(f"Non-existent endpoint status: {response.status_code}")
        
        if response.status_code == 404:
            print("✓ Correctly returned 404 for non-existent endpoint")
        else:
            print(f"✗ Unexpected status: {response.status_code}")
    
    except requests.exceptions.RequestException as e:
        print(f"Error testing non-existent endpoint: {e}")

def main():
    """Run all error handling tests"""
    print("RAG Application Error Handling Test Suite")
    print("=" * 50)
    
    # Check if server is running
    if not test_health_endpoint():
        print("\n❌ Server is not running or not accessible.")
        print("Please start the backend server first:")
        print("cd rag-app/backend && python main.py")
        return
    
    print("\n✅ Server is running, proceeding with tests...")
    
    # Run all tests
    test_invalid_file_upload()
    test_chat_without_documents()
    test_invalid_chat_messages()
    test_valid_upload_and_chat()
    test_error_response_format()
    
    print("\n" + "=" * 50)
    print("Error handling test suite completed!")

if __name__ == "__main__":
    main()
