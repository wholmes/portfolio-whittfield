@echo off
echo ================================
echo Portfolio CMS Setup
echo ================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js found
node --version
echo.

REM Install dependencies
echo Installing dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)
echo [OK] Dependencies installed
echo.

REM Initialize database
echo Initializing database...
node init-db.js
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to initialize database
    pause
    exit /b 1
)
echo [OK] Database initialized
echo.

echo ================================
echo Setup complete!
echo ================================
echo.
echo To start the server:
echo   npm start
echo.
echo Then visit:
echo   Admin Panel: http://localhost:3001/admin.html
echo   Portfolio:   http://localhost:3001/portfolio.html
echo   API:         http://localhost:3001/api
echo.
echo For development with auto-reload:
echo   npm run dev
echo.
pause
