@echo off
echo ========================================
echo HAP 视图插件发布脚本
echo ========================================
echo.

cd /d %~dp0

echo [1/5] 运行类型检查...
call npm run type-check
if %errorlevel% neq 0 (
    echo 类型检查失败！
    pause
    exit /b 1
)

echo.
echo [2/5] 运行 Lint 检查...
call npm run lint
if %errorlevel% neq 0 (
    echo Lint 检查失败！
    pause
    exit /b 1
)

echo.
echo [3/5] 构建生产版本...
call npm run build:prod
if %errorlevel% neq 0 (
    echo 构建失败！
    pause
    exit /b 1
)

echo.
echo [4/5] 检查发布内容...
call npm pack --dry-run

echo.
echo [5/5] 准备发布...
echo.
echo 注意：发布前请确保：
echo 1. 已登录 npm (运行: npm login)
echo 2. 包名未被占用
echo 3. 版本号已更新
echo.
pause

echo.
echo 正在发布到 npm...
call npm publish

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo 发布成功！
    echo ========================================
) else (
    echo.
    echo ========================================
    echo 发布失败，请检查错误信息
    echo ========================================
)

pause
