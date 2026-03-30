#!/bin/bash
# Quick start script for Intern Management System

echo "🚀 Starting Intern Management System..."
echo ""

# Start backend in background
echo "📦 Starting backend server on port 5000..."
npm run server &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 2

# Start frontend
echo "🎨 Starting frontend on port 5173..."
npm run dev

# Cleanup on exit
trap "kill $BACKEND_PID" EXIT
