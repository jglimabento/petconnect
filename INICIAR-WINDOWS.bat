@echo off
cd /d "%~dp0"
where docker >nul 2>nul
if errorlevel 1 (
  echo Instale o Docker Desktop e tente novamente.
  pause
  exit /b 1
)
docker compose up --build -d
if errorlevel 1 (
  echo Nao foi possivel iniciar. Confira se o Docker Desktop esta aberto.
  pause
  exit /b 1
)
start "" http://localhost:8080
pause
