@echo off
setlocal
cd /d "%~dp0"
title QUPOTEX AI SIGNAL GENERATOR PRO

echo ============================================
echo  QUPOTEX AI SIGNAL GENERATOR PRO
echo  Active Signal Scanner Final Ready
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or not found in PATH.
  echo Install Node.js LTS from https://nodejs.org/ then run this file again.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm is not available. Please reinstall Node.js LTS.
  pause
  exit /b 1
)

echo [1/4] Setting public npm registry...
call npm config set registry https://registry.npmjs.org/ >nul 2>nul

if not exist node_modules (
  echo [2/4] Installing dependencies if needed...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo [ERROR] npm install failed. Check internet/proxy or run FIX_NPM_PUBLIC_REGISTRY.bat.
    pause
    exit /b 1
  )
) else (
  echo [2/4] node_modules already present. Skipping install.
)

echo [3/4] Opening app in browser...
start "" "http://127.0.0.1:5177"

echo [4/4] Starting local data proxy/server...
echo Keep this window open. Closing it will stop the app.
echo.
call npm run start
pause
