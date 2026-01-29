#!/bin/bash

# Quick start script - runs both backend and frontend

echo "================================"
echo "HRMS Lite - Starting Application"
echo "================================"
echo ""

# Start backend in background
echo "Starting backend server..."
cd backend
source venv/bin/activate 2>/dev/null || {
    echo "⚠️  Virtual environment not found. Run ./backend/setup.sh first"
    exit 1
}

uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!
echo "✓ Backend started (PID: $BACKEND_PID) - http://localhost:8000"
cd ..

# Wait a bit for backend to start
sleep 2

# Start frontend
echo "Starting frontend..."
cd frontend
npm run dev &
FRONTEND_PID=$!
echo "✓ Frontend started (PID: $FRONTEND_PID) - http://localhost:5173"
cd ..

echo ""
echo "================================"
echo "✅ Application Running!"
echo "================================"
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for Ctrl+C
wait
