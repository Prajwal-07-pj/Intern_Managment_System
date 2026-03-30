@echo off
REM Quick start script for Intern Management System on Windows

echo 🚀 Starting Intern Management System...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Start backend in a new window
echo 📦 Starting backend server on port 5000...
start "Backend Server" cmd /k "npm run server"

REM Wait for backend to start
timeout /t 3 /nobreak

REM Start frontend in a new window
echo 🎨 Starting frontend on port 5173...
start "Frontend Development" cmd /k "npm run dev"

echo.
echo ✅ Both servers are starting...
echo 📱 Frontend: http://localhost:5173
echo 🔌 Backend: http://localhost:5000
echo.
echo MongoDB Connection: mongodb+srv://Prajwal:...@interns.1ix9dy3.mongodb.net
