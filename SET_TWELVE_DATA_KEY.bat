@echo off
setlocal
cd /d "%~dp0"
title Set Twelve Data API Key

echo ============================================
echo  SET TWELVE DATA API KEY
echo ============================================
echo.
echo Paste your Twelve Data API key below.
echo It will be saved only in this local folder:
echo %cd%\TWELVEDATA_API_KEY.txt
echo.
set /p TDKEY=API Key: 
if "%TDKEY%"=="" (
  echo [ERROR] Empty key. Nothing saved.
  pause
  exit /b 1
)
> TWELVEDATA_API_KEY.txt echo %TDKEY%
echo.
echo [OK] API key saved.
echo Now run START_QUPOTEX_REAL_DATA.bat
pause
