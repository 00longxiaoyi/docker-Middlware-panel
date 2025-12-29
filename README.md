# Docker 中间件管理面板

一个简洁优雅的 Docker 中间件管理面板，支持一键安装、管理和卸载常用中间件。

## 功能特性

- 🐳 **Docker 容器管理**：一键安装、启动、停止、删除中间件容器
- 🗄️ **多中间件支持**：MySQL、PostgreSQL、Redis、MongoDB
- 🔐 **配置管理**：自定义密码、用户、端口等配置
- 📊 **状态监控**：实时查看容器运行状态
- 📝 **日志查看**：实时查看容器运行日志
- 💾 **数据持久化**：使用 Docker 卷保证数据安全
- 🎨 **现代化界面**：基于 React + Tailwind CSS 的深色主题界面
- ⚡ **快速部署**：一键安装脚本，Docker Compose 支持

## 支持的中间件

- **MySQL** (5.7, 8.0)
- **PostgreSQL** (13, 14, 15, 16)
- **Redis** (6, 7)
- **MongoDB** (5, 6, 7)

## 快速开始

### 方式一：自动安装（推荐）

```bash
# 运行安装脚本
./setup.sh

# 启动开发服务器
npm run dev

# 访问面板
# http://localhost:5173
```

### 方式二：Docker Compose 部署

```bash
# 一键启动
docker-compose up -d

# 访问面板
# http://localhost:3000
```

### 方式三：手动安装

详见 [INSTALL.md](INSTALL.md)

## 使用说明

### 安装中间件

1. 在面板中选择要安装的中间件
2. 选择版本
3. 配置端口、密码等参数
4. 点击"安装"按钮

### 管理中间件

- **启动/停止**：点击对应容器的启动/停止按钮
- **修改配置**：点击"设置"图标，修改密码、端口等
- **卸载**：点击"删除"按钮，可选择是否保留数据卷

### 连接中间件

安装完成后，可以使用以下信息连接：

```
Host: localhost
Port: <配置的端口>
Username: <配置的用户名>
Password: <配置的密码>
```

## 技术栈

- **后端**：Node.js + Express + Dockerode
- **前端**：React + Vite + TailwindCSS
- **容器**：Docker

## 安全建议

- 不要在生产环境暴露面板端口
- 定期备份数据卷
- 使用强密码
- 限制 Docker API 访问权限

## 项目结构

详见 [STRUCTURE.md](STRUCTURE.md)

## 贡献

欢迎提交 Issue 和 Pull Request！

## 常见问题

### 1. 无法连接到 Docker

确保 Docker 服务正在运行，并且当前用户有权限访问 Docker socket：

```bash
sudo usermod -aG docker $USER
```

### 2. 端口冲突

修改 `.env` 文件中的端口配置：

```env
PORT=5001  # 修改为其他端口
```

### 3. 容器无法启动

查看容器日志排查问题：
- 点击容器的"查看日志"按钮
- 或使用命令：`docker logs <container-name>`

更多问题请查看 [USAGE.md](USAGE.md)

## 开发计划

- [ ] 支持更多中间件（Elasticsearch, RabbitMQ 等）
- [ ] 容器配置编辑功能
- [ ] 数据备份和恢复
- [ ] 用户认证和权限管理
- [ ] 多语言支持
- [ ] 容器性能监控图表
- [ ] 批量操作功能

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 作者

如有问题或建议，欢迎通过 Issue 反馈。
