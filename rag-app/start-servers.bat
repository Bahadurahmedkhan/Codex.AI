@echo off
echo ========================================
echo    Starting Cortex RAG Application
echo ========================================
echo.

echo [1/3] Checking if .env file exists...
if not exist "backend\.env" (
    echo ERROR: .env file not found in backend directory!
    echo Please create backend\.env with your HUGGINGFACEHUB_API_TOKEN
    echo Example:
    echo HUGGINGFACEHUB_API_TOKEN=your_token_here
    pause
    exit /b 1
)

echo [2/3] Starting Backend Server...
start "Cortex Backend" cmd /k "cd /d %~dp0\backend && call venv\Scripts\activate && echo Backend starting on http://localhost:8000 && python main.py"

echo [3/3] Starting Frontend Server...
timeout /t 3 /nobreak >nul
start "Cortex Frontend" cmd /k "cd /d %~dp0\frontend && echo Frontend starting on http://localhost:5173 && npm run dev"

echo.
echo ========================================
echo    Servers are starting up...
echo ========================================
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Press any key to close this window...
pause >nul
