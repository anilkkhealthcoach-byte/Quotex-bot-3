@echo off
cd /d "%~dp0"
echo Setting npm registry to public npm registry...
call npm config set registry https://registry.npmjs.org/
echo Cleaning npm cache...
call npm cache verify
echo Done. Now run START_QUPOTEX_REAL_DATA.bat again.
pause
