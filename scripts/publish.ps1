# HAP 视图插件发布脚本 (PowerShell)

$ErrorActionPreference = "Stop"

Write-Host "🚀 开始发布流程..." -ForegroundColor Green

# 检查是否在正确的目录
if (-not (Test-Path "package.json")) {
    Write-Host "错误: 未找到 package.json，请确保在项目根目录运行此脚本" -ForegroundColor Red
    exit 1
}

# 检查是否有未提交的更改
$gitStatus = git status --porcelain
if ($gitStatus) {
    Write-Host "警告: 检测到未提交的更改" -ForegroundColor Yellow
    $continue = Read-Host "是否继续? (y/n)"
    if ($continue -ne "y" -and $continue -ne "Y") {
        exit 1
    }
}

# 运行 lint
Write-Host "运行 lint 检查..." -ForegroundColor Green
npm run lint
if ($LASTEXITCODE -ne 0) {
    Write-Host "Lint 检查失败" -ForegroundColor Red
    exit 1
}

# 运行类型检查
Write-Host "运行类型检查..." -ForegroundColor Green
npm run type-check
if ($LASTEXITCODE -ne 0) {
    Write-Host "类型检查失败" -ForegroundColor Red
    exit 1
}

# 构建
Write-Host "构建生产版本..." -ForegroundColor Green
npm run build:prod
if ($LASTEXITCODE -ne 0) {
    Write-Host "构建失败" -ForegroundColor Red
    exit 1
}

# 检查构建产物
if (-not (Test-Path "dist")) {
    Write-Host "错误: dist 目录不存在" -ForegroundColor Red
    exit 1
}

# 显示将要发布的内容
Write-Host "检查发布内容..." -ForegroundColor Green
npm pack --dry-run

# 确认发布
$confirm = Read-Host "确认发布到 npm? (y/n)"
if ($confirm -ne "y" -and $confirm -ne "Y") {
    Write-Host "已取消发布"
    exit 0
}

# 发布
Write-Host "发布到 npm..." -ForegroundColor Green
npm publish
if ($LASTEXITCODE -ne 0) {
    Write-Host "发布失败" -ForegroundColor Red
    exit 1
}

# 获取版本号
$packageJson = Get-Content "package.json" | ConvertFrom-Json
$version = $packageJson.version

Write-Host "✅ 发布成功!" -ForegroundColor Green
Write-Host "版本: $version"
Write-Host "包名: hap-view-plugin"
Write-Host "查看: https://www.npmjs.com/package/hap-view-plugin"

# 询问是否创建 git tag
$createTag = Read-Host "是否创建 git tag v$version? (y/n)"
if ($createTag -eq "y" -or $createTag -eq "Y") {
    git tag "v$version"
    git push origin "v$version"
    Write-Host "Git tag 已创建并推送" -ForegroundColor Green
}

Write-Host "🎉 发布流程完成!" -ForegroundColor Green
