@echo off
echo Setting up Cortex RAG Application...

echo.
echo Setting up Backend...
cd backend
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
cd ..

echo.
echo Setting up Frontend...
cd frontend
npm install
cd ..

echo.
echo Setup complete!
echo.
echo To start the application:
echo 1. Make sure Ollama is running with llama3 model
echo 2. Run start-backend.bat in one terminal
echo 3. Run start-frontend.bat in another terminal
echo 4. Open http://localhost:5173 in your browser
echo.
pause
