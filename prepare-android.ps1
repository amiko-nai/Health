$ErrorActionPreference = 'Stop'

Write-Host "=== StepTrack: подготовка Android-проекта ===" -ForegroundColor Cyan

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
  Write-Host "Устанавливаю npm-зависимости..." -ForegroundColor Cyan
  npm install
}

Write-Host "Собираю веб-интерфейс..." -ForegroundColor Cyan
npm run build

if (-not (Test-Path "android")) {
  Write-Host "Создаю Android-проект Capacitor..." -ForegroundColor Cyan
  npx cap add android
}

Write-Host "Синхронизирую файлы с Android-проектом..." -ForegroundColor Cyan
npx cap sync android

Write-Host "Открываю Android Studio..." -ForegroundColor Green
npx cap open android
