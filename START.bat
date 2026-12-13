@echo off
setlocal
cd /d "%~dp0"
title EvolvEd AI
where node >nul 2>nul || goto nonode
where npm.cmd >nul 2>nul || goto nonode
if not exist ".venv\Scripts\python.exe" goto makevenv
rem A .venv copied from another computer points at that computer's Python: rebuild it.
".venv\Scripts\python.exe" -c "import sys" >nul 2>nul
if not errorlevel 1 goto backend
echo Rebuilding the Python environment for this computer...
rmdir /s /q .venv
:makevenv
where py >nul 2>nul
if errorlevel 1 goto python
py -3.12 -m venv .venv >nul 2>nul && goto backend
py -3 -m venv .venv || goto failed
goto backend
:python
python -m venv .venv || goto failed
:backend
set "PY=.venv\Scripts\python.exe"
"%PY%" -c "import sys; assert sys.version_info >= (3,11), 'Python 3.11+ required'" || goto failed
fc /b requirements.txt .venv\evolved-requirements.txt >nul 2>nul
if errorlevel 1 goto install
"%PY%" -c "import fastapi,faiss,langgraph,sqlalchemy,alembic,httpx,pypdf" >nul 2>nul
if not errorlevel 1 goto frontend
:install
"%PY%" -m pip install -r requirements.txt || goto failed
copy /y requirements.txt .venv\evolved-requirements.txt >nul
:frontend
pushd frontend
fc /b package-lock.json node_modules\.evolved-lock >nul 2>nul
if errorlevel 1 goto npm
if exist node_modules\.bin\vite.cmd goto build
:npm
call npm.cmd ci --no-audit --no-fund && goto npmdone
rem Windows sometimes locks files during install (antivirus); retry once.
echo Retrying the frontend install...
call npm.cmd ci --no-audit --no-fund || goto buildfailed
:npmdone
copy /y package-lock.json node_modules\.evolved-lock >nul
:build
call npm.cmd run build || goto buildfailed
popd
if not exist .env copy .env.example .env >nul
"%PY%" launch.py %*
if errorlevel 1 goto failed
exit /b 0
:buildfailed
popd
goto failed
:nonode
echo Install Node.js 22.12 or newer with npm.
:failed
echo EvolvEd AI could not start. Review the error above.
pause
exit /b 1
