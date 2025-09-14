@echo off
echo Starting Cortex Frontend...
cd /d "%~dp0"
cd frontend
echo Frontend server starting on http://localhost:5173
npm run dev
pause
