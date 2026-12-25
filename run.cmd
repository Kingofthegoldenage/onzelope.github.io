@echo off
rem Starts Onzelope with Node if it is installed, otherwise with the Node runtime inside VS Code.
rem Usage: run.cmd
cd /d "%~dp0"
set "ARGS=%*"
if "%ARGS%"=="" set "ARGS=server.js"
where node >nul 2>nul
if %errorlevel%==0 (
  node %ARGS%
  exit /b
)
set "CODE=%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe"
if not exist "%CODE%" (
  echo Node.js 22.13 or newer is required: https://nodejs.org
  exit /b 1
)
set ELECTRON_RUN_AS_NODE=1
"%CODE%" %ARGS%
