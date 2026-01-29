#!/bin/bash

# HRMS Lite - Quick Setup Script
# This script helps set up the backend with compatible Python version

echo "================================"
echo "HRMS Lite Backend Setup"
echo "================================"
echo ""

# Check for compatible Python versions
if command -v python3.12 &> /dev/null; then
    PYTHON_CMD="python3.12"
    echo "✓ Found Python 3.12"
elif command -v python3.11 &> /dev/null; then
    PYTHON_CMD="python3.11"
    echo "✓ Found Python 3.11"
elif command -v python3.13 &> /dev/null; then
    PYTHON_CMD="python3.13"
    echo "✓ Found Python 3.13"
else
    echo "⚠️  No compatible Python version found (3.11, 3.12, or 3.13)"
    echo ""
    echo "Options:"
    echo "1. Install Python 3.12: brew install python@3.12"
    echo "2. Use Docker (see README.md)"
    echo "3. Install Rust and use Python 3.14: curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh"
    exit 1
fi

echo "Using $PYTHON_CMD"
echo ""

# Create virtual environment
echo "Creating virtual environment..."
rm -rf venv
$PYTHON_CMD -m venv venv
echo "✓ Virtual environment created"
echo ""

# Activate and install dependencies
echo "Installing dependencies..."
source venv/bin/activate
pip install --upgrade pip > /dev/null 2>&1
pip install -r requirements.txt
echo "✓ Dependencies installed"
echo ""

# Check PostgreSQL
echo "Checking PostgreSQL..."
if command -v psql &> /dev/null; then
    echo "✓ PostgreSQL is installed"
    
    # Create database if it doesn't exist
    createdb -U postgres hrms_lite 2>/dev/null && echo "✓ Database created" || echo "✓ Database already exists"
else
    echo "⚠️  PostgreSQL not found"
    echo "Install with: brew install postgresql@15"
    echo "Start with: brew services start postgresql@15"
    exit 1
fi

echo ""
echo "================================"
echo "✅ Setup Complete!"
echo "================================"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env and configure DATABASE_URL"
echo "2. Run: source venv/bin/activate"
echo "3. Seed database: python -m app.seed"
echo "4. Start server: uvicorn app.main:app --reload"
echo ""
