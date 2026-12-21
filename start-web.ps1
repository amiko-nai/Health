$ErrorActionPreference = 'Stop'

Write-Host "=== StepTrack: запуск веб-версии ===" -ForegroundColor Cyan

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host "Node.js не найден. Установи Node.js 22 LTS или новее: https://nodejs.org/" -ForegroundColor Yellow
  exit 1
}

$major = [int]((node -p "process.versions.node.split('.')[0]").Trim())
if ($major -lt 22) {
  Write-Host "Нужен Node.js 22 или новее. Текущая версия: $(node --version)" -ForegroundColor Yellow
  exit 1
}

if (-not (Test-Path "node_modules")) {
  Write-Host "Устанавливаю зависимости проекта..." -ForegroundColor Cyan
  npm install
}

Write-Host "Открой адрес http://localhost:5173 в браузере на этом компьютере." -ForegroundColor Green
npm run dev
