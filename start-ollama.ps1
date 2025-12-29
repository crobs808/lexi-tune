#!/usr/bin/env pwsh
# Start Ollama server and pull mistral model

Write-Host "Starting Ollama..." -ForegroundColor Green

# Check if ollama is installed
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    Write-Host "Ollama not found. Please install from https://ollama.ai/" -ForegroundColor Red
    exit 1
}

# Pull mistral model if not already present
Write-Host "Checking for mistral model..." -ForegroundColor Yellow
ollama list | Select-String "mistral" > $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Pulling mistral model (this may take a few minutes)..." -ForegroundColor Yellow
    ollama pull mistral
}

# Start the Ollama server
Write-Host "Starting Ollama server on localhost:11434..." -ForegroundColor Green
ollama serve
