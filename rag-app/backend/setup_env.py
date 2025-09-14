#!/usr/bin/env python3
"""
Setup script to help configure the Hugging Face API token
"""
import os

def setup_env_file():
    """Create or update the .env file with Hugging Face API token"""
    env_file = ".env"
    
    print("Hugging Face API Token Setup")
    print("=" * 40)
    print()
    print("To use this RAG application, you need a Hugging Face API token.")
    print("You can get a free token from: https://huggingface.co/settings/tokens")
    print()
    
    # Check if .env file already exists
    if os.path.exists(env_file):
        print(f"⚠️  {env_file} file already exists.")
        response = input("Do you want to update it? (y/n): ").lower().strip()
        if response != 'y':
            print("Setup cancelled.")
            return
    
    # Get API token from user
    print()
    api_token = input("Enter your Hugging Face API token: ").strip()
    
    if not api_token:
        print("❌ No token provided. Setup cancelled.")
        return
    
    # Create .env file
    env_content = f"""# Hugging Face API Token
# Get your token from: https://huggingface.co/settings/tokens
HUGGINGFACEHUB_API_TOKEN={api_token}
"""
    
    try:
        with open(env_file, 'w') as f:
            f.write(env_content)
        print(f"✅ {env_file} file created successfully!")
        print()
        print("Next steps:")
        print("1. Restart your backend server")
        print("2. Upload a PDF document")
        print("3. Try asking questions about the document")
    except Exception as e:
        print(f"❌ Error creating {env_file} file: {e}")

if __name__ == "__main__":
    setup_env_file()
