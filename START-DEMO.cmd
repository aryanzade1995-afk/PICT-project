@echo off
setlocal
cd /d "%~dp0"
set "MULETRACE_AUTH=off"
echo Local demo: no login or OTP required.
echo Open http://localhost:8002/console after startup.
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" -m uvicorn app:app --app-dir backend --host 127.0.0.1 --port 8002
) else (
  python -m uvicorn app:app --app-dir backend --host 127.0.0.1 --port 8002
)
pause
