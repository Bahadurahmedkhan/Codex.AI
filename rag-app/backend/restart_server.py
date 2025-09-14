#!/usr/bin/env python3
"""
Script to restart the server with the new configuration
"""
import subprocess
import sys
import time
import requests

def restart_server():
    """Restart the server with new configuration"""
    print("🔄 Restarting RAG Backend Server...")
    print("=" * 50)
    
    # Kill any existing server processes
    try:
        subprocess.run(["taskkill", "/f", "/im", "python.exe"], capture_output=True)
        print("✅ Stopped existing server processes")
    except:
        print("ℹ️  No existing server processes found")
    
    # Wait a moment
    time.sleep(2)
    
    # Start the server
    print("🚀 Starting server with new configuration...")
    try:
        # Start server in background
        process = subprocess.Popen([
            sys.executable, "start_server.py"
        ], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        
        # Wait for server to start
        print("⏳ Waiting for server to start...")
        time.sleep(5)
        
        # Test if server is running
        try:
            response = requests.get('http://localhost:8000/health', timeout=5)
            if response.status_code == 200:
                print("✅ Server started successfully!")
                print("🌐 Server is running at: http://localhost:8000")
                print()
                print("📋 Next steps:")
                print("1. Go to your frontend application")
                print("2. Upload a PDF document")
                print("3. Ask questions about the document")
                print()
                print("💡 The server is now using the improved LLM configuration!")
                return True
            else:
                print(f"❌ Server health check failed: {response.status_code}")
                return False
        except requests.exceptions.ConnectionError:
            print("❌ Server is not responding. Check the logs for errors.")
            return False
            
    except Exception as e:
        print(f"❌ Error starting server: {e}")
        return False

if __name__ == "__main__":
    restart_server()
