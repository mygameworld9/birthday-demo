# 智能生日侦探 - 启动脚本 (PowerShell)

Write-Host "========================================"
Write-Host "  智能生日侦探 - 本地开发服务器"
Write-Host "========================================"
Write-Host ""

Set-Location -LiteralPath $PSScriptRoot

Write-Host "正在启动服务器..."
Write-Host ""
Write-Host "访问地址: http://127.0.0.1:8080" -ForegroundColor Green
Write-Host "          http://localhost:8080" -ForegroundColor Green
Write-Host ""
Write-Host "按 Ctrl+C 停止服务器"
Write-Host "========================================"
Write-Host ""

# 检查 Python 是否安装
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "错误: 未检测到 Python，请先安装 Python 3" -ForegroundColor Red
    Write-Host "下载地址: https://www.python.org/downloads/" -ForegroundColor Yellow
    pause
    exit 1
}

# 检查 src 目录是否存在
if (-not (Test-Path "src")) {
    Write-Host "错误: src 目录不存在" -ForegroundColor Red
    pause
    exit 1
}

# 启动服务器
try {
    python -m http.server 8080 --directory src
} catch {
    Write-Host "错误: 服务器启动失败" -ForegroundColor Red
    Write-Host $_.Exception.Message
    pause
}

