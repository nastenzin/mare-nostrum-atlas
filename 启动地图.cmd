@echo off
setlocal
cd /d "%~dp0"
python -B serve.py --port 0 --open
if errorlevel 1 pause
