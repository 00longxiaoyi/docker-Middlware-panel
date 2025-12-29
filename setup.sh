#!/bin/bash

# Docker 中间件管理面板 - 快速启动脚本

set -e

echo "======================================"
echo "Docker 中间件管理面板 - 快速启动"
echo "======================================"
echo ""

# 检查 Docker 是否运行
if ! docker info > /dev/null 2>&1; then
    echo "❌ 错误: Docker 未运行，请先启动 Docker"
    exit 1
fi

echo "✅ Docker 已运行"

# 检查 Node.js
if ! command -v node > /dev/null 2>&1; then
    echo "❌ 错误: 未找到 Node.js，请先安装 Node.js 16+"
    exit 1
fi

echo "✅ Node.js 已安装 ($(node -v))"

# 安装后端依赖
echo ""
echo "📦 安装后端依赖..."
npm install

# 安装前端依赖
echo ""
echo "📦 安装前端依赖..."
cd client
npm install
cd ..

# 创建 .env 文件
if [ ! -f .env ]; then
    echo ""
    echo "📝 创建 .env 文件..."
    cp .env.example .env
    echo "✅ .env 文件已创建"
fi

echo ""
echo "======================================"
echo "✅ 安装完成！"
echo "======================================"
echo ""
echo "启动开发服务器："
echo "  npm run dev"
echo ""
echo "访问地址："
echo "  http://localhost:5173"
echo ""
echo "使用 Docker Compose 部署："
echo "  docker-compose up -d"
echo ""
echo "查看文档："
echo "  README.md    - 项目介绍"
echo "  INSTALL.md   - 安装指南"
echo "  USAGE.md     - 使用指南"
echo "  API.md       - API 文档"
echo ""
