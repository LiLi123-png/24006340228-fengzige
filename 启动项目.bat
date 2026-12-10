﻿﻿﻿﻿﻿@echo off
REM ============================================================
REM 姓名：冯子格 | 学号：24006340228 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
REM 说明：智能雷达汽车检测平台一键启动脚本（UTF-8 BOM 编码 + chcp 65001）
REM ============================================================
chcp 65001 >nul
setlocal
title 智能雷达汽车检测平台 启动器
cd /d "%~dp0"

echo ============================================================
echo   智能雷达汽车检测平台 启动器    冯子格 / 24006340228
echo ============================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js 后重试。
    echo.
    pause
    exit /b 1
)

if not exist "backend\node_modules" (
    echo [1/3] 首次运行，正在安装后端依赖...
    pushd backend
    call npm install
    popd
    if errorlevel 1 (
        echo [错误] 依赖安装失败，请检查网络或 Node.js 环境。
        echo.
        pause
        exit /b 1
    )
) else (
    echo [1/3] 后端依赖已就绪。
)

netstat -ano | findstr ":9228" | findstr "LISTENING" >nul 2>&1
if errorlevel 1 (
    echo [2/3] 正在后台启动后端服务（端口 9228）...
    start "fzg backend" /d "%~dp0backend" cmd /k "npm start"
    ping -n 4 127.0.0.1 >nul
) else (
    echo [2/3] 检测到 9228 端口已在运行，跳过启动。
)

echo [3/3] 正在打开前端首页：http://localhost:9228
start "" "http://localhost:9228"

echo.
echo 启动完成。服务运行在单独的命令行窗口中，关闭该窗口即停止服务。
ping -n 4 127.0.0.1 >nul
exit /b 0
