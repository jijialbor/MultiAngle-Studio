@echo off
REM Opens a local preview of the MultiAngle Studio website at http://localhost:8080
REM Needs Python (python.org) OR Node.js installed. Close this window to stop.
cd /d "%~dp0docs"
where python >nul 2>nul && (
  start "" http://localhost:8080/
  start "" "http://localhost:8080/admin/?local=1"
  python -m http.server 8080
  goto :eof
)
where npx >nul 2>nul && (
  start "" http://localhost:8080/
  start "" "http://localhost:8080/admin/?local=1"
  npx --yes http-server -p 8080 -c-1
  goto :eof
)
echo Python or Node.js is required for the local preview.
echo Install Python from https://www.python.org/downloads/ (tick "Add to PATH"), then run this again.
pause
