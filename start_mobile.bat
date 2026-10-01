@echo off
title ServiceHub Mobile Tunnel Launcher
echo ============================================================
echo   ServiceHub Mobile App Tunnel Launcher (Expo SDK 57)
echo   Target Device: Realme Narzo 70 Pro 5G (Cellular / Wi-Fi)
echo ============================================================
echo.
tasklist /fi "imagename eq cloudflared.exe" 2>nul | findstr /i "cloudflared.exe" >nul
if errorlevel 1 (
    echo [Tunnel] Starting Cloudflare tunnel for mobile access...
    start /min "Cloudflare Tunnel" "%~dp0cloudflared.exe" tunnel --url http://127.0.0.1:5000
) else (
    echo [Tunnel] Cloudflare tunnel process is active.
)
echo.
cd /d "%~dp0mobile"
echo Starting Metro Bundler with Tunnel and Cache Cleared...
npx expo start --go --tunnel -c
pause
