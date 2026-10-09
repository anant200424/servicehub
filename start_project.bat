@echo off
title ServiceHub Enterprise Launcher
cd /d "%~dp0"

echo ============================================================
echo   ServiceHub Fullstack Project Launcher
echo   - Backend:  http://localhost:5000
echo   - Frontend: http://localhost:5173
echo   - Database: MongoDB Atlas (Connected)
echo ============================================================
echo.
echo Launching local development servers...
start "" http://localhost:5173
npm run dev
pause
 