@echo off
echo Starting Cortex Backend...
cd /d "%~dp0"
cd backend
call venv\Scripts\activate
echo Backend server starting on http://localhost:8000
python main.py
pause
