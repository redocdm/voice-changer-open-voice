# Voice Changer Setup Script for Windows
# Run this script to set up the development environment

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  Voice Changer Setup Script" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version 2>$null
if ($nodeVersion) {
    Write-Host "  Node.js found: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "  Node.js not found! Please install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check Python
Write-Host "Checking Python..." -ForegroundColor Yellow
$pythonVersion = python --version 2>$null
if ($pythonVersion) {
    Write-Host "  Python found: $pythonVersion" -ForegroundColor Green
} else {
    Write-Host "  Python not found! Please install from https://python.org/" -ForegroundColor Red
    exit 1
}

# Check FFmpeg
Write-Host "Checking FFmpeg..." -ForegroundColor Yellow
$ffmpegVersion = ffmpeg -version 2>$null | Select-Object -First 1
if ($ffmpegVersion) {
    Write-Host "  FFmpeg found" -ForegroundColor Green
} else {
    Write-Host "  FFmpeg not found! Please install from https://ffmpeg.org/download.html" -ForegroundColor Red
    Write-Host "  After downloading, add the bin folder to your PATH" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Installing Node.js dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
Push-Location python
pip install -r requirements.txt
Pop-Location

Write-Host ""
Write-Host "==================================" -ForegroundColor Green
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green
Write-Host ""
Write-Host "To start the app in development mode:" -ForegroundColor Cyan
Write-Host "  npm run electron:dev" -ForegroundColor White
Write-Host ""
Write-Host "To build for production:" -ForegroundColor Cyan
Write-Host "  npm run electron:build" -ForegroundColor White
Write-Host ""
Write-Host "Note: Add voice models (.pth files) to the 'models' folder" -ForegroundColor Yellow
Write-Host "See models/README.md for details" -ForegroundColor Yellow

