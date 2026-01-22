#!/bin/bash

# HAP 视图插件发布脚本

set -e

echo "🚀 开始发布流程..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查是否在正确的目录
if [ ! -f "package.json" ]; then
    echo -e "${RED}错误: 未找到 package.json，请确保在项目根目录运行此脚本${NC}"
    exit 1
fi

# 检查是否有未提交的更改
if [ -n "$(git status --porcelain)" ]; then
    echo -e "${YELLOW}警告: 检测到未提交的更改${NC}"
    read -p "是否继续? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 运行 lint
echo -e "${GREEN}运行 lint 检查...${NC}"
npm run lint || {
    echo -e "${RED}Lint 检查失败${NC}"
    exit 1
}

# 运行类型检查
echo -e "${GREEN}运行类型检查...${NC}"
npm run type-check || {
    echo -e "${RED}类型检查失败${NC}"
    exit 1
}

# 构建
echo -e "${GREEN}构建生产版本...${NC}"
npm run build:prod || {
    echo -e "${RED}构建失败${NC}"
    exit 1
}

# 检查构建产物
if [ ! -d "dist" ]; then
    echo -e "${RED}错误: dist 目录不存在${NC}"
    exit 1
fi

# 显示将要发布的内容
echo -e "${GREEN}检查发布内容...${NC}"
npm pack --dry-run

# 确认发布
read -p "确认发布到 npm? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "已取消发布"
    exit 0
fi

# 发布
echo -e "${GREEN}发布到 npm...${NC}"
npm publish || {
    echo -e "${RED}发布失败${NC}"
    exit 1
}

# 获取版本号
VERSION=$(node -p "require('./package.json').version")

echo -e "${GREEN}✅ 发布成功!${NC}"
echo -e "版本: ${VERSION}"
echo -e "包名: hap-view-plugin"
echo -e "查看: https://www.npmjs.com/package/hap-view-plugin"

# 询问是否创建 git tag
read -p "是否创建 git tag v${VERSION}? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    git tag "v${VERSION}"
    git push origin "v${VERSION}"
    echo -e "${GREEN}Git tag 已创建并推送${NC}"
fi

echo -e "${GREEN}🎉 发布流程完成!${NC}"
