#!/usr/bin/env pwsh
# Start Ollama server and pull llama2 model

Write-Host "Starting Ollama..." -ForegroundColor Green

# Check if ollama is installed
if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
    Write-Host "Ollama not found. Please install from https://ollama.ai/" -ForegroundColor Red
    exit 1
}

# Pull llama2 model if not already present
Write-Host "Checking for llama2 model..." -ForegroundColor Yellow
ollama list | Select-String "llama2" > $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Pulling llama2 model (this may take a few minutes)..." -ForegroundColor Yellow
    ollama pull llama2
}

# Start the Ollama server
Write-Host "Starting Ollama server on localhost:11434..." -ForegroundColor Green
ollama serve
