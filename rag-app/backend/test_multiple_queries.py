#!/usr/bin/env python3
"""
Test script to check for the 'index out of range' error with multiple queries
"""
import requests
import time

def test_multiple_queries():
    """Test multiple queries to see if we can reproduce the error"""
    print("🧪 Testing Multiple Queries...")
    print("=" * 50)
    
    test_queries = [
        "What is this document about?",
        "What are the main topics?",
        "Summarize the content",
        "What information is available?",
        "What is the purpose of this document?",
        "What are the key features?",
        "What is the main content?",
        "What does this document explain?",
        "What are the important points?",
        "What is the overview?"
    ]
    
    success_count = 0
    error_count = 0
    
    for i, query in enumerate(test_queries, 1):
        print(f"\n{i}. Testing query: '{query}'")
        try:
            response = requests.post('http://localhost:8000/chat', 
                                   json={'message': query}, 
                                   timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                print(f"   ✅ Success - Response: {result['response'][:100]}...")
                success_count += 1
            else:
                print(f"   ❌ Error - Status: {response.status_code}")
                print(f"   Response: {response.text}")
                error_count += 1
                
        except Exception as e:
            print(f"   ❌ Exception: {e}")
            error_count += 1
        
        # Small delay between requests
        time.sleep(1)
    
    print(f"\n📊 Results:")
    print(f"   ✅ Successful: {success_count}")
    print(f"   ❌ Errors: {error_count}")
    print(f"   📈 Success Rate: {success_count/(success_count+error_count)*100:.1f}%")
    
    if error_count > 0:
        print(f"\n⚠️  Found {error_count} errors. Check the server logs for details.")
    else:
        print(f"\n🎉 All queries successful!")

if __name__ == "__main__":
    test_multiple_queries()
