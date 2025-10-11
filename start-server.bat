@echo off
REM 智能生日侦探 - 启动脚本

echo ========================================
echo   智能生日侦探 - 本地开发服务器
echo ========================================
echo.

cd /d "%~dp0"

echo 正在启动服务器...
echo.
echo 访问地址: http://127.0.0.1:8080
echo          http://localhost:8080
echo.
echo 按 Ctrl+C 停止服务器
echo ========================================
echo.

python -m http.server 8080 --directory src

pause

