@echo off
echo ========================================
echo    Testing Cortex RAG Connection
echo ========================================
echo.

echo [1/4] Checking if .env file exists...
if exist "backend\.env" (
    echo ✓ .env file found
) else (
    echo ✗ .env file missing - this will cause backend to fail
    echo   Please create backend\.env with HUGGINGFACEHUB_API_TOKEN
)

echo.
echo [2/4] Checking if backend server is running...
curl -s http://localhost:8000/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ Backend server is running on port 8000
) else (
    echo ✗ Backend server is NOT running on port 8000
    echo   Start it with: start-backend.bat
)

echo.
echo [3/4] Checking if frontend server is running...
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ Frontend server is running on port 5173
) else (
    echo ✗ Frontend server is NOT running on port 5173
    echo   Start it with: start-frontend.bat
)

echo.
echo [4/4] Checking port usage...
echo Port 8000 usage:
netstat -an | findstr :8000
echo.
echo Port 5173 usage:
netstat -an | findstr :5173

echo.
echo ========================================
echo    Test Complete
echo ========================================
pause
